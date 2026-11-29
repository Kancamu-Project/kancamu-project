mod catalog;
mod install;
mod platform;
mod release;
mod selfupdate;
mod store;
mod version;

use std::io::{IsTerminal, Write};

use catalog::Tool;
use store::State;

const VERSION: &str = env!("CARGO_PKG_VERSION");

const HELP: &str = "mu: install, update, and run the tools of Kancamu

Usage: mu <command> [tool] [options]

Commands:
  list                 The tools, and which are installed
  outdated             The installed tools that have a newer version
  info <tool>          Details of a tool
  install <tool>...    Download, check, and install tools
  update [tool]...     Update the installed tools (all of them when none is named)
  remove <tool>...     Remove tools
  run <tool> [args]    Run a tool (`mu <tool>` does the same)
  self-update          Update mu itself
  doctor               Check the folder, the PATH, and the connections
  version              The version of mu
  help                 This text

Options:
  -f, --force          Install again even when the version is the same
  -h, --help           This text
  -V, --version        The version of mu

Aliases: ls, add, upgrade, rm, uninstall, open

Everything lives in the folder mu (in your home folder); set MU_HOME to use another one.";

enum Failure {
    Usage(String),
    Other(String),
}

impl From<String> for Failure {
    fn from(message: String) -> Self {
        Self::Other(message)
    }
}

type Done = Result<(), Failure>;

fn main() {
    selfupdate::clean();
    let code = match run(std::env::args().skip(1).collect()) {
        Ok(()) => 0,
        Err(Failure::Usage(message)) => {
            eprintln!("mu: {message}\nTry `mu help`.");
            2
        }
        Err(Failure::Other(message)) => {
            eprintln!("mu: {message}");
            1
        }
    };
    std::process::exit(code);
}

fn run(arguments: Vec<String>) -> Done {
    let force = arguments.iter().any(|item| item == "-f" || item == "--force");
    let words: Vec<String> = arguments.iter().filter(|item| *item != "-f" && *item != "--force").cloned().collect();
    let Some(command) = words.first().map(String::as_str) else {
        return summary();
    };
    let rest = &words[1..];
    match command {
        "help" | "-h" | "--help" => Ok(println!("{HELP}")),
        "version" | "-V" | "--version" => show_version(),
        "list" | "ls" => list(),
        "outdated" => outdated(),
        "info" => info(one(rest, "info")?),
        "install" | "add" => each(rest, "install", |agent, tools, id| install(agent, tools, id, force)),
        "update" | "upgrade" => update(rest, force),
        "remove" | "uninstall" | "rm" => each(rest, "remove", |_, tools, id| remove(tools, id)),
        "run" | "open" => launch(one(&rest[..rest.len().min(1)], "run")?, &rest[1..]),
        "self-update" => self_update(force),
        "doctor" => doctor(),
        other if other.starts_with('-') => Err(Failure::Usage(format!("unknown option {other}"))),
        other => {
            let agent = release::agent();
            let tools = catalog::load(&agent)?;
            if catalog::find(&tools, other).is_some() { launch(other, rest) } else { Err(Failure::Usage(format!("unknown command or tool {other}"))) }
        }
    }
}

fn one<'a>(rest: &'a [String], command: &str) -> Result<&'a str, Failure> {
    rest.first().map(String::as_str).ok_or_else(|| Failure::Usage(format!("{command} needs the name of a tool")))
}

fn each(rest: &[String], command: &str, action: impl Fn(&ureq::Agent, &[Tool], &str) -> Result<(), String>) -> Done {
    if rest.is_empty() {
        return Err(Failure::Usage(format!("{command} needs the name of a tool")));
    }
    let agent = release::agent();
    let tools = catalog::load(&agent)?;
    let mut failed = 0;
    for id in rest {
        if let Err(error) = action(&agent, &tools, id) {
            eprintln!("mu: {id}: {error}");
            failed += 1;
        }
    }
    if failed == 0 { Ok(()) } else { Err(Failure::Other(format!("{failed} of {} failed", rest.len()))) }
}

fn known<'a>(tools: &'a [Tool], id: &str) -> Result<&'a Tool, String> {
    catalog::find(tools, id).ok_or_else(|| "not in the list of tools (see `mu list`)".to_string())
}

fn summary() -> Done {
    println!("mu {VERSION}\n");
    println!("{HELP}\n");
    println!("Installed: {} (folder {})", store::load().installed.len(), store::root().display());
    Ok(())
}

fn show_version() -> Done {
    println!("mu {VERSION}");
    match selfupdate::latest(&release::agent()) {
        Ok(latest) if version::is_newer(&latest.version, VERSION) => println!("A newer version is available: {}. Run `mu self-update`.", latest.version),
        Ok(_) => println!("It is the latest version."),
        Err(_) => {}
    }
    Ok(())
}

fn list() -> Done {
    let tools = catalog::load(&release::agent())?;
    let state = store::load();
    let width = tools.iter().map(|tool| tool.id.len()).max().unwrap_or(0);
    for tool in &tools {
        let mark = state.installed.get(&tool.id).map_or_else(|| "-".to_string(), |item| item.version.clone());
        println!("{:width$}  {:10} {}", tool.id, mark, if tool.description.is_empty() { &tool.name } else { &tool.description });
    }
    println!("\n{} tools, {} installed.", tools.len(), state.installed.len());
    Ok(())
}

fn outdated() -> Done {
    let agent = release::agent();
    let tools = catalog::load(&agent)?;
    let state = store::load();
    let mut any = false;
    for (id, installed) in &state.installed {
        let Some(tool) = catalog::find(&tools, id) else { continue };
        match release::fetch(&agent, tool) {
            Ok(latest) if version::is_newer(&latest.version, &installed.version) => {
                println!("{id}  {} -> {}", installed.version, latest.version);
                any = true;
            }
            Ok(_) => {}
            Err(error) => eprintln!("mu: {id}: {error}"),
        }
    }
    if !any {
        println!("Everything is up to date.");
    }
    Ok(())
}

fn info(id: &str) -> Done {
    let agent = release::agent();
    let tools = catalog::load(&agent)?;
    let tool = known(&tools, id)?;
    let state = store::load();
    println!("{} ({})", tool.name, tool.id);
    if !tool.description.is_empty() {
        println!("{}", tool.description);
    }
    match (&tool.github, &tool.latest) {
        (Some(repo), _) => println!("Source:    https://github.com/{repo}"),
        (_, Some(path)) => println!("Source:    {}/{path}", catalog::site()),
        _ => {}
    }
    match state.installed.get(&tool.id) {
        Some(installed) => {
            println!("Installed: {} ({})", installed.version, installed.kind);
            if let Some(exe) = install::program_of(tool, installed) {
                println!("Program:   {}", exe.display());
            }
        }
        None => println!("Installed: no"),
    }
    match release::fetch(&agent, tool) {
        Ok(latest) => println!("Latest:    {}", latest.version),
        Err(error) => println!("Latest:    {error}"),
    }
    Ok(())
}

fn bar() -> impl Fn(u64, u64) {
    let show = std::io::stderr().is_terminal();
    move |done, total| {
        if !show {
            return;
        }
        let megabytes = |bytes: u64| bytes as f64 / 1_048_576.0;
        if total > 0 {
            eprint!("\r  {:5.1} / {:.1} MB ({:3}%)", megabytes(done), megabytes(total), done * 100 / total);
        } else {
            eprint!("\r  {:5.1} MB", megabytes(done));
        }
        let _ = std::io::stderr().flush();
    }
}

fn install(agent: &ureq::Agent, tools: &[Tool], id: &str, force: bool) -> Result<(), String> {
    let tool = known(tools, id)?;
    let mut state = store::load();
    let release = release::fetch(agent, tool)?;
    if let Some(installed) = state.installed.get(&tool.id) {
        if !force && !version::is_newer(&release.version, &installed.version) {
            println!("{} {} is already installed and up to date (use --force to install it again).", tool.name, installed.version);
            return Ok(());
        }
    }
    let previous = state.installed.get(&tool.id).cloned();
    println!("Installing {} {}...", tool.name, release.version);
    let installed = install::install(tool, &release, previous.as_ref(), &bar());
    if std::io::stderr().is_terminal() {
        eprintln!();
    }
    let installed = installed?;
    println!("{} {} is installed.", tool.name, installed.version);
    state.installed.insert(tool.id.clone(), installed);
    store::save(&state)
}

fn remove(tools: &[Tool], id: &str) -> Result<(), String> {
    let tool = known(tools, id)?;
    let mut state = store::load();
    let installed = state.installed.get(&tool.id).cloned().ok_or("it is not installed")?;
    install::uninstall(tool, &installed)?;
    state.installed.remove(&tool.id);
    store::save(&state)?;
    println!("{} is removed.", tool.name);
    Ok(())
}

fn update(rest: &[String], force: bool) -> Done {
    let agent = release::agent();
    let tools = catalog::load(&agent)?;
    let state = store::load();
    let ids: Vec<String> = if rest.is_empty() { state.installed.keys().cloned().collect() } else { rest.to_vec() };
    let mut failed = 0;
    for id in &ids {
        let result = match known(&tools, id) {
            Ok(tool) if state.installed.contains_key(&tool.id) => install(&agent, &tools, id, force),
            Ok(_) => Err("it is not installed".to_string()),
            Err(error) => Err(error),
        };
        if let Err(error) = result {
            eprintln!("mu: {id}: {error}");
            failed += 1;
        }
    }
    if ids.is_empty() {
        println!("Nothing is installed.");
    }
    if let Ok(latest) = selfupdate::latest(&agent) {
        if version::is_newer(&latest.version, VERSION) {
            println!("mu {} is available: run `mu self-update`.", latest.version);
        }
    }
    if failed == 0 { Ok(()) } else { Err(Failure::Other(format!("{failed} of {} failed", ids.len()))) }
}

fn launch(id: &str, arguments: &[String]) -> Done {
    let agent = release::agent();
    let tools = catalog::load(&agent)?;
    let tool = known(&tools, id)?;
    let state: State = store::load();
    let installed = state.installed.get(&tool.id).ok_or_else(|| Failure::Other(format!("{} is not installed: run `mu install {}`", tool.name, tool.id)))?;
    let code = install::launch(tool, installed, arguments)?;
    if code == 0 { Ok(()) } else { std::process::exit(code) }
}

fn self_update(force: bool) -> Done {
    let agent = release::agent();
    let latest = selfupdate::latest(&agent)?;
    if !force && !version::is_newer(&latest.version, VERSION) {
        println!("mu {VERSION} is the latest version.");
        return Ok(());
    }
    println!("Updating mu {VERSION} -> {}...", latest.version);
    let result = selfupdate::apply(&agent, &latest, &bar());
    if std::io::stderr().is_terminal() {
        eprintln!();
    }
    result?;
    println!("mu {} is installed.", latest.version);
    Ok(())
}

fn doctor() -> Done {
    let root = store::root();
    let agent = release::agent();
    let mark = |ok: bool| if ok { "ok  " } else { "FAIL" };
    println!("{} mu {VERSION}, {}", mark(platform::can_install()), platform::key());
    println!("{} folder {}", mark(std::fs::create_dir_all(&root).is_ok()), root.display());
    let on_path = std::env::var_os("PATH").is_some_and(|paths| std::env::split_paths(&paths).any(|path| path == root));
    println!("{} the folder is in PATH{}", mark(on_path), if on_path { "" } else { " (open a new terminal after the install script, or add it)" });
    let site = agent.get(&format!("{}/{}", catalog::site(), selfupdate::LATEST)).call().is_ok();
    println!("{} {}", mark(site), catalog::site());
    let github = agent.get("https://api.github.com/rate_limit").call().is_ok();
    println!("{} api.github.com", mark(github));
    println!("{} the list of tools", mark(catalog::load(&agent).is_ok()));
    if site && github { Ok(()) } else { Err(Failure::Other("a connection failed".to_string())) }
}
