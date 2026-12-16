const { app, BrowserWindow, ipcMain, Menu } = require("electron");
const path = require("path");
const fs = require("fs");

//インストールしたフォルダの data に置く
function get_data_dir()
{
    if(app.isPackaged){
        let exe_dir = path.dirname(process.execPath);
        //npm run usb で入れたとき girls1/app と girls1/data
        if(fs.existsSync(path.join(exe_dir, "..", "さくらちゃんに会う.bat"))){
            return path.join(exe_dir, "..", "data");
        }
        return path.join(exe_dir, "data");
    }
    return path.join(__dirname, "data");
}

function read_json(name, def)
{
    let file = path.join(get_data_dir(), name);
    try{
        let text = fs.readFileSync(file, "utf8");
        return JSON.parse(text);
    }catch(e){
        return def;
    }
}

function write_json(name, obj)
{
    let dir = get_data_dir();
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, name), JSON.stringify(obj, null, 2), "utf8");
}

const default_settings = {
    ai: "none",
    lmstudio_url: "http://localhost:1234",
    lmstudio_model: "",
    gemini_model: "gemini-2.5-flash-lite",
    gemini_key: ""
};

function load_settings()
{
    let s = read_json("settings.json", {});
    return Object.assign({}, default_settings, s);
}

//画面にはキーそのものを渡さない
function settings_for_screen()
{
    let s = load_settings();
    let has_key = s.gemini_key != "";
    delete s.gemini_key;
    s.has_gemini_key = has_key;
    return s;
}


async function fetch_timeout(url, opt, ms)
{
    let ctrl = new AbortController();
    let timer = setTimeout(() => ctrl.abort(), ms);
    try{
        opt.signal = ctrl.signal;
        return await fetch(url, opt);
    }finally{
        clearTimeout(timer);
    }
}

async function ask_lmstudio(s, system, messages)
{
    let base = s.lmstudio_url.replace(/\/+$/, "");
    let model = s.lmstudio_model;
    if(model == ""){
        //空ならいま読み込んでるモデル
        let res = await fetch_timeout(base + "/v1/models", { method: "GET" }, 5000);
        let j = await res.json();
        if(!j.data || j.data.length == 0){
            throw new Error("LM Studio にモデルが読み込まれていません");
        }
        model = j.data[0].id;
    }
    let body = {
        model: model,
        messages: [{ role: "system", content: system }].concat(messages),
        max_tokens: 200,
        temperature: 0.8
    };
    let res = await fetch_timeout(base + "/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
    }, 60000);
    if(res.ok == false){
        throw new Error("LM Studio の返事がおかしいです（" + res.status + "）");
    }
    let j = await res.json();
    return j.choices[0].message.content;
}

async function ask_gemini(s, system, messages)
{
    if(s.gemini_key == ""){
        throw new Error("Gemini のキーがまだ入っていません");
    }
    let contents = [];
    for(let i=0;i<messages.length;i++){
        let m = messages[i];
        contents.push({
            role: m.role == "assistant" ? "model" : "user",
            parts: [{ text: m.content }]
        });
    }
    let body = {
        systemInstruction: { parts: [{ text: system }] },
        contents: contents,
        generationConfig: { maxOutputTokens: 300, temperature: 0.9 }
    };
    let url = "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(s.gemini_model) + ":generateContent";
    let res = await fetch_timeout(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": s.gemini_key },
        body: JSON.stringify(body)
    }, 30000);
    if(res.ok == false){
        throw new Error("Gemini の返事がおかしいです（" + res.status + "）");
    }
    let j = await res.json();
    //std::cout... じゃなかった console.log(JSON.stringify(j));
    let cand = j.candidates && j.candidates[0];
    if(!cand || !cand.content || !cand.content.parts){
        throw new Error("Gemini から返事が来ませんでした");
    }
    let text = "";
    for(let i=0;i<cand.content.parts.length;i++){
        if(cand.content.parts[i].text){
            text += cand.content.parts[i].text;
        }
    }
    return text;
}


//パソコン側にキャッシュとか作らない 全部 data/electron へ
//ready より前じゃないとだめ
let el_dir = path.join(get_data_dir(), "electron");
app.setPath("userData", el_dir);
app.setPath("sessionData", el_dir);
app.setPath("crashDumps", path.join(el_dir, "crash"));
app.setAppLogsPath(path.join(el_dir, "logs"));


ipcMain.handle("settings:get", () => {
    return settings_for_screen();
});

ipcMain.handle("settings:set", (e, next) => {
    let s = load_settings();
    let keys = ["ai", "lmstudio_url", "lmstudio_model", "gemini_model"];
    for(let i=0;i<keys.length;i++){
        if(typeof next[keys[i]] == "string"){
            s[keys[i]] = next[keys[i]].trim();
        }
    }
    //キーは入れたときだけ上書き
    if(typeof next.gemini_key == "string" && next.gemini_key.trim() != ""){
        s.gemini_key = next.gemini_key.trim();
    }
    if(next.forget_key == true){
        s.gemini_key = "";
    }
    write_json("settings.json", s);
    return settings_for_screen();
});

ipcMain.handle("save:get", () => {
    return read_json("save.json", null);
});

ipcMain.handle("save:set", (e, obj) => {
    write_json("save.json", obj);
    return true;
});

ipcMain.handle("ai:ask", async (e, req) => {
    let s = load_settings();
    try{
        let text;
        if(s.ai == "lmstudio"){
            text = await ask_lmstudio(s, req.system, req.messages);
        }else if(s.ai == "gemini"){
            text = await ask_gemini(s, req.system, req.messages);
        }else{
            return { ok: false, error: "off" };
        }
        return { ok: true, text: text };
    }catch(err){
        return { ok: false, error: String(err.message || err) };
    }
});


function make_window()
{
    let win = new BrowserWindow({
        width: 1280,
        height: 760,
        minWidth: 960,
        minHeight: 600,
        title: "さくらちゃん",
        backgroundColor: "#141a2e",
        webPreferences: {
            preload: path.join(__dirname, "preload.js"),
            contextIsolation: true,
            nodeIntegration: false,
            spellcheck: false
        }
    });
    win.loadFile(path.join(__dirname, "src", "index.html"));
}

app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    make_window();
});

app.on("window-all-closed", () => {
    app.quit();
});
