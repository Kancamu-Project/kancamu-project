mod catalog;
mod install;
mod platform;
mod release;
mod resident;
mod serve;
mod store;
mod version;

use std::io::{IsTerminal, Write};

use catalog::Tool;
use store::State;

const VERSION: &str = env!("CARGO_PKG_VERSION");

const HELP: &str = "Hubmu: install, update, and run the tools of Kancamu

Usage: mu <command> [tool] [options]

Commands:
  list                 The tools, and which are installed
  outdated             The installed tools that have a newer version
  info <tool>          Details of a tool
  install <tool>...    Download, check, and install tools
  update [tool]...     Update the installed tools (all of them when none is named)
  remove <tool>...     Remove tools
  run <tool> [args]    Run a tool, and install it first when it is not installed (`mu <tool>` does the same)
  web [app]            Open the website of Kancamu (or one of its apps) in the browser
  setup                Keep Hubmu on this computer: it starts with the system and runs in the background, so the web apps of Kancamu use their tools by themselves
  start                Start Hubmu in the background (when it is not running)
  stop                 Stop Hubmu in the background
  status               Whether Hubmu runs in the background, on which port, and its tools
  doctor               Check the folder and the connections
  version              The version of mu
  help                 This text

Options:
  -f, --force          Install again even when the version is the same
  -o, --origin <site>  Another address of a web page that may use mu (setup, start, serve)
  -h, --help           This text
  -V, --version        The version of mu

Aliases: ls, add, upgrade, rm, uninstall, open, site

Without `setup`, Hubmu is not kept on the computer: the command downloads it, runs it, and removes it.
What it keeps (what is installed, and Hubmu itself after `setup`) is in the folder kancamu/hubmu of your home folder; set HUBMU_HOME to use another one.";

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
    let (words, origins) = split_options(&arguments);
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
        "web" | "site" => web(rest.first().map(String::as_str)),
        "setup" => setup(&origins, rest.iter().any(|item| item == "--remove")),
        "serve" => serve::serve(&origins).map_err(Failure::Other),
        "start" => start(&origins),
        "stop" => stop(),
        "status" => status(),
        "doctor" => doctor(),
        other if other.starts_with('-') => Err(Failure::Usage(format!("unknown option {other}"))),
        other => {
            let agent = release::agent();
            let tools = catalog::load(&agent)?;
            if catalog::find(&tools, other).is_some() { launch(other, rest) } else { Err(Failure::Usage(format!("unknown command or tool {other}"))) }
        }
    }
}

fn split_options(arguments: &[String]) -> (Vec<String>, Vec<String>) {
    let mut words = Vec::new();
    let mut origins = Vec::new();
    let mut iter = arguments.iter();
    while let Some(item) = iter.next() {
        match item.as_str() {
            "-f" | "--force" => {}
            "-o" | "--origin" => origins.extend(iter.next().cloned()),
            _ => words.push(item.clone()),
        }
    }
    (words, origins)
}

fn web_address(site: &str, app: Option<&str>) -> Result<String, String> {
    match app {
        None => Ok(format!("{site}/")),
        Some(name) if !name.is_empty() && name.bytes().all(|byte| byte.is_ascii_alphanumeric() || byte == b'-') => Ok(format!("{site}/{}/", name.to_ascii_lowercase())),
        Some(_) => Err("web takes the name of an app, such as steamu".to_string()),
    }
}

fn web(app: Option<&str>) -> Done {
    let address = web_address(&catalog::site(), app).map_err(Failure::Usage)?;
    platform::open_address(&address)?;
    println!("Opening {address}");
    Ok(())
}

fn setup(origins: &[String], remove: bool) -> Done {
    if remove {
        if resident::remove()? {
            println!("Hubmu no longer starts with the system, is out of the PATH, and is removed from {}.", resident::program().display());
        } else {
            println!("Hubmu no longer starts with the system and is out of the PATH. This copy is in use, so delete {} when this terminal is closed.", resident::program().display());
        }
        return Ok(());
    }
    let done = resident::setup(origins)?;
    println!("Hubmu is running in the background on http://127.0.0.1:{}.", done.port);
    match done.path {
        Ok(()) => println!("Type `mu` here (when the command of the site ran) or in a new terminal: the folder of Hubmu is now in the PATH of your user."),
        Err(error) => println!("It is not in the PATH: {error}"),
    }
    match done.autostart {
        Ok(()) => println!("It starts with the system. The apps of Kancamu use their tools by themselves."),
        Err(error) => println!("It does not start with the system: {error}"),
    }
    println!("Stop it with `mu stop`, and remove it with `mu setup --remove`.");
    Ok(())
}

fn start(origins: &[String]) -> Done {
    let exe = if resident::program().exists() { resident::program() } else { std::env::current_exe().map_err(|error| error.to_string())? };
    let port = resident::start(&exe, origins)?;
    println!("Hubmu is running on http://127.0.0.1:{port}.");
    Ok(())
}

fn stop() -> Done {
    if resident::stop()? {
        println!("Hubmu is stopped.");
    } else {
        println!("Hubmu was not running.");
    }
    Ok(())
}

fn status() -> Done {
    let Some(port) = serve::running_port() else {
        println!("Hubmu is not running in the background (`mu setup` keeps it running).");
        return Ok(());
    };
    let info = serve::ping(port).unwrap_or_default();
    println!("Hubmu {} is running on http://127.0.0.1:{port}.", info["version"].as_str().unwrap_or("?"));
    println!("Starts with the system: {}", if resident::autostart_is_on() { "yes" } else { "no" });
    println!("In the PATH of this terminal: {}", if resident::program().parent().is_some_and(resident::in_path) { "yes" } else { "no" });
    for tool in info["tools"].as_array().into_iter().flatten() {
        let mark = |key: &str| if tool[key] == true { "yes" } else { "no" };
        println!("  {}  installed: {}  running: {}", tool["id"].as_str().unwrap_or("?"), mark("installed"), mark("running"));
    }
    Ok(())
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
    println!("Hubmu {VERSION}\n");
    println!("{HELP}\n");
    println!("Installed: {} (folder {})", store::load().installed.len(), store::root().display());
    Ok(())
}

fn show_version() -> Done {
    println!("Hubmu {VERSION}");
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
            if let Some(exe) = install::program_of(installed) {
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
    if failed == 0 { Ok(()) } else { Err(Failure::Other(format!("{failed} of {} failed", ids.len()))) }
}

fn launch(id: &str, arguments: &[String]) -> Done {
    let agent = release::agent();
    let tools = catalog::load(&agent)?;
    let tool = known(&tools, id)?;
    if !store::load().installed.contains_key(&tool.id) {
        install(&agent, &tools, id, false)?;
    }
    let state: State = store::load();
    let installed = state.installed.get(&tool.id).ok_or_else(|| Failure::Other(format!("{} is not installed", tool.name)))?;
    install::launch(installed, arguments)?;
    Ok(())
}

fn doctor() -> Done {
    let root = store::root();
    let agent = release::agent();
    let mark = |ok: bool| if ok { "ok  " } else { "FAIL" };
    println!("{} mu {VERSION}, {}", mark(platform::can_install()), platform::key());
    println!("{} folder {}", mark(std::fs::create_dir_all(&root).is_ok()), root.display());
    let site = agent.get(&format!("{}/{}", catalog::site(), catalog::LIST)).call().is_ok();
    println!("{} {}", mark(site), catalog::site());
    let github = agent.get("https://api.github.com/rate_limit").call().is_ok();
    println!("{} api.github.com", mark(github));
    println!("{} the list of tools", mark(catalog::load(&agent).is_ok()));
    if site && github { Ok(()) } else { Err(Failure::Other("a connection failed".to_string())) }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_website_or_one_app_of_it_is_opened() {
        assert_eq!(web_address("https://kancamu.site", None).unwrap(), "https://kancamu.site/");
        assert_eq!(web_address("https://kancamu.site", Some("Steamu")).unwrap(), "https://kancamu.site/steamu/");
        assert!(web_address("https://kancamu.site", Some("../x")).is_err());
        assert!(web_address("https://kancamu.site", Some("a b")).is_err());
        assert!(web_address("https://kancamu.site", Some("")).is_err());
    }
}
