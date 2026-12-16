//girls1 本体

//ブラウザで直接開いたとき用（electronじゃないとき）
if(!window.api){
    window.api = {
        get_settings: async () => ({ ai: "none", lmstudio_url: "http://localhost:1234", lmstudio_model: "", gemini_model: "gemini-2.5-flash-lite", has_gemini_key: false }),
        set_settings: async (s) => s,
        get_save: async () => JSON.parse(localStorage.getItem("save") || "null"),
        set_save: async (obj) => { localStorage.setItem("save", JSON.stringify(obj)); return true; },
        ask_ai: async () => ({ ok: false, error: "off" })
    };
}

const $ = (id) => document.getElementById(id);

const EXS = ["normal", "smile", "happy", "surprised", "troubled", "sulky", "sad"];
const BGS = ["danwa", "byoushitsu"];
let img_ext = {};//png があれば png

let save = { state: null, endings: [] };
let st = null;//いまの状態
let settings = null;

let lines_now = [];
let li = 0;
let typing = false;
let type_timer = null;
let full_text = "";
let waiting = "none";//none line choice free end
let free_left = 0;
let hub_list = [];


function check_img(path_no_ext)
{
    return new Promise((ok) => {
        let im = new Image();
        im.onload = () => ok("png");
        im.onerror = () => ok("svg");
        im.src = path_no_ext + ".png";
    });
}

async function load_imgs()
{
    for(let i=0;i<EXS.length;i++){
        img_ext["sakura/" + EXS[i]] = await check_img("../assets/sakura/" + EXS[i]);
    }
    for(let i=0;i<BGS.length;i++){
        img_ext["bg/" + BGS[i]] = await check_img("../assets/bg/" + BGS[i]);
    }
}

function set_chara(ex)
{
    if(EXS.indexOf(ex) < 0){
        ex = "normal";
    }
    let key = "sakura/" + ex;
    $("chara").src = "../assets/" + key + "." + (img_ext[key] || "svg");
    $("chara").classList.remove("off");
    st.ex = ex;
}

function hide_chara()
{
    $("chara").classList.add("off");
    st.ex = "";
}

function set_bg(name)
{
    let key = "bg/" + name;
    $("bg").src = "../assets/" + key + "." + (img_ext[key] || "svg");
    st.bg = name;
}


function new_state()
{
    return {
        node: "start",
        kokoro: 0,
        flags: {},
        visits: 0,
        done: [],
        log: [],
        bg: "danwa",
        ex: ""
    };
}

async function write_save()
{
    save.state = st;
    await window.api.set_save(save);
}

function add_log(who, text)
{
    st.log.push({ who: who, text: text });
    if(st.log.length > 14){
        st.log.shift();
    }
}


//---- 画面きりかえ ----
function show_screen(id)
{
    let all = ["title", "endings", "ending", "settings"];
    for(let i=0;i<all.length;i++){
        $(all[i]).classList.toggle("hidden", all[i] != id);
    }
    $("menu_btn").classList.toggle("hidden", id != "");
    $("menu").classList.add("hidden");
}

function refresh_title()
{
    $("btn_continue").disabled = (save.state == null);
    $("btn_endings").disabled = (save.endings.length == 0);
}


//---- 1行ずつ ----
function show_line(who, text)
{
    let name = $("name");
    name.className = "";
    if(who == "sakura"){
        name.textContent = "さくら";
        name.classList.add("sakura");
    }else if(who == "me"){
        name.textContent = "あなた";
    }else{
        name.textContent = "";
        name.classList.add("empty");
    }
    $("text").className = (who == "narr") ? "narr" : "";

    full_text = text;
    let i = 0;
    typing = true;
    $("next").classList.add("hidden");
    $("text").textContent = "";
    clearInterval(type_timer);
    type_timer = setInterval(() => {
        i++;
        $("text").textContent = full_text.slice(0, i);
        if(i >= full_text.length){
            end_typing();
        }
    }, 35);
}

function end_typing()
{
    clearInterval(type_timer);
    typing = false;
    $("text").textContent = full_text;
    if(waiting == "line"){
        $("next").classList.remove("hidden");
    }
}

function play_lines()
{
    while(li < lines_now.length){
        let l = lines_now[li];
        //フラグつきの行はフラグがあるときだけ
        if(l[3] && !st.flags[l[3]]){
            li++;
            continue;
        }
        if(l[0] == "sakura"){
            set_chara(l[2] || st.ex || "normal");
        }
        add_log(l[0], l[1]);
        show_line(l[0], l[1]);
        waiting = "line";
        li++;
        return;
    }
    after_lines();
}

function on_next()
{
    if(waiting != "line"){
        return;
    }
    if(typing){
        end_typing();
        return;
    }
    play_lines();
}


//---- ノード ----
function goto_node(id)
{
    let node = SCENARIO[id];
    if(!node){
        console.log("ないノード: " + id);//!!
        id = "hub";
        node = SCENARIO.hub;
    }
    st.node = id;
    st.free_done = false;

    if(node.kokoro){
        st.kokoro += node.kokoro;
    }
    if(node.hub){
        do_hub();
        return;
    }
    if(node.lines){
        set_bg(node.bg || "danwa");
        if(node.hide){
            hide_chara();
        }
    }
    write_save();

    lines_now = node.lines || [];
    li = 0;
    $("choices").innerHTML = "";
    play_lines();
}

function after_lines()
{
    let node = SCENARIO[st.node];

    if(node.hub){
        show_choices(hub_list);
        return;
    }
    if(node.free && st.free_done != true){
        st.free_done = true;
        start_free(node.free.turns);
        return;
    }
    st.free_done = false;
    after_lines_2(node);
}

function after_lines_2(node)
{
    if(node.choices){
        show_choices(node.choices);
        return;
    }
    if(node.branch){
        for(let i=0;i<node.branch.length;i++){
            if(st.kokoro >= node.branch[i].kokoro){
                goto_node(node.branch[i].go);
                return;
            }
        }
    }
    if(node.end){
        show_ending(node.end);
        return;
    }
    goto_node(node.go);
}

function show_choices(list)
{
    waiting = "choice";
    $("next").classList.add("hidden");
    let box = $("choices");
    box.innerHTML = "";
    for(let i=0;i<list.length;i++){
        let c = list[i];
        let b = document.createElement("button");
        b.textContent = c.text;
        b.addEventListener("click", (e) => {
            e.stopPropagation();
            pick(c);
        });
        box.appendChild(b);
    }
}

function pick(c)
{
    $("choices").innerHTML = "";
    if(c.kokoro){
        st.kokoro += c.kokoro;
    }
    if(c.flag){
        st.flags[c.flag] = true;
    }
    if(c.topic){
        st.done.push(c.topic);
        st.visits++;
    }
    goto_node(c.go);
}

function do_hub()
{
    if(st.visits >= VISITS){
        goto_node("last");
        return;
    }
    set_bg("danwa");
    set_chara("normal");
    write_save();

    let list = [];
    for(let i=0;i<TOPICS.length;i++){
        let t = TOPICS[i];
        if(st.done.indexOf(t.go) >= 0){
            continue;
        }
        if(t.need && st.kokoro < t.need){
            continue;
        }
        list.push({ text: t.text, go: t.go, topic: t.go });
    }

    hub_list = list;
    lines_now = [["narr", DAY_TEXT[st.visits] || "夜。"]];
    li = 0;
    play_lines();
}


//---- 自由に話す ----
function start_free(turns)
{
    free_left = turns;
    waiting = "free";
    $("next").classList.add("hidden");
    $("free").classList.remove("hidden");
    $("free_input").value = "";
    $("free_note").textContent = (settings.ai == "none") ? "（アドリブAIはオフです。決まった返事をします）" : "";
    $("free_input").focus();
}

function end_free()
{
    $("free").classList.add("hidden");
    waiting = "none";
    after_lines();
}

function make_prompt(said)
{
    let scene = (st.bg == "byoushitsu") ? "夜、さくらの病室。" : "夜中の病院の談話室。";
    let kyori = "まだ打ち解けていない。";
    if(st.kokoro >= 6){
        kyori = "かなり心を開いてきている。でも素直にはなれない。";
    }else if(st.kokoro >= 3){
        kyori = "少しだけ心を開いてきている。";
    }
    let log = "";
    for(let i=0;i<st.log.length;i++){
        let l = st.log[i];
        let who = (l.who == "sakura") ? "さくら" : (l.who == "me") ? "相手" : "（地の文）";
        log += who + "：" + l.text + "\n";
    }
    let system = SAKURA_SHEET + "\n\n【いまの場面】\n" + scene + "相手は検査入院中の人で、夜の談話室で知り合った。\nさくらの気持ち：" + kyori;
    let user = "これまでの会話：\n" + log + "\n相手の言葉：「" + said + "」\n\nさくらとして、表情つきで短く返事をしてください。";
    return { system: system, messages: [{ role: "user", content: user }] };
}

async function send_free()
{
    let said = $("free_input").value.trim();
    if(said == "" || waiting != "free"){
        return;
    }
    $("free_input").value = "";
    $("free_send").disabled = true;
    $("free_skip").disabled = true;

    add_log("me", said);
    show_line("me", said);

    let reply = null;
    if(settings.ai != "none"){
        $("free_note").textContent = "（考え中……）";
        let r = await window.api.ask_ai(make_prompt(said));
        if(r.ok){
            reply = parse_ai_text(r.text);
        }else{
            //だめなら決まった返事
            $("free_note").textContent = "（AIにつながりませんでした：" + r.error + "）";
        }
    }
    if(reply == null){
        reply = pick_fallback(said);
    }else{
        $("free_note").textContent = "";
    }

    await wait_ms(500);
    set_chara(reply.ex);
    add_log("sakura", reply.text);
    show_line("sakura", reply.text);

    free_left--;
    $("free_send").disabled = false;
    $("free_skip").disabled = false;
    if(free_left <= 0){
        //読み終わるまで待ってから
        waiting = "line";
        lines_now = [];
        li = 0;
        $("free").classList.add("hidden");
    }else{
        $("free_input").focus();
    }
}

function wait_ms(ms)
{
    return new Promise((ok) => setTimeout(ok, ms));
}


//---- おわり ----
async function show_ending(end)
{
    waiting = "end";
    if(save.endings.indexOf(end.id) < 0){
        save.endings.push(end.id);
    }
    st = null;
    save.state = null;
    await window.api.set_save(save);
    $("ending_title").textContent = "「" + end.title + "」";
    show_screen("ending");
}

function show_endings()
{
    let ul = $("ending_list");
    ul.innerHTML = "";
    for(let i=0;i<ENDINGS.length;i++){
        let li2 = document.createElement("li");
        if(save.endings.indexOf(ENDINGS[i].id) >= 0){
            li2.textContent = "「" + ENDINGS[i].title + "」";
        }else{
            li2.textContent = "？？？";
        }
        ul.appendChild(li2);
    }
    show_screen("endings");
}


//---- 設定 ----
let settings_from = "title";

function open_settings(from)
{
    settings_from = from;
    let s = settings;
    let radios = document.querySelectorAll("input[name=ai]");
    for(let i=0;i<radios.length;i++){
        radios[i].checked = (radios[i].value == s.ai);
    }
    $("lm_url").value = s.lmstudio_url;
    $("lm_model").value = s.lmstudio_model;
    $("gm_model").value = s.gemini_model;
    $("gm_key").value = "";
    show_key_state();
    dim_fields();
    $("set_msg").textContent = "";
    show_screen("settings");
}

function show_key_state()
{
    $("gm_key_state").textContent = settings.has_gemini_key ? "キーは保存ずみです（画面には出しません）" : "キーはまだ入っていません";
}

function get_ai_radio()
{
    let r = document.querySelector("input[name=ai]:checked");
    if(r){
        return r.value;
    }
    return "none";
}

function dim_fields()
{
    let ai = get_ai_radio();
    $("set_lm").classList.toggle("dim", ai != "lmstudio");
    $("set_gemini").classList.toggle("dim", ai != "gemini");
}

async function save_settings()
{
    settings = await window.api.set_settings({
        ai: get_ai_radio(),
        lmstudio_url: $("lm_url").value,
        lmstudio_model: $("lm_model").value,
        gemini_model: $("gm_model").value,
        gemini_key: $("gm_key").value
    });
    $("gm_key").value = "";
    show_key_state();
    $("set_msg").textContent = "保存しました。";
}

async function test_ai()
{
    await save_settings();
    if(settings.ai == "none"){
        $("set_msg").textContent = "アドリブAIは「使わない」になっています。";
        return;
    }
    $("set_msg").textContent = "話しかけています……";
    let r = await window.api.ask_ai({
        system: SAKURA_SHEET,
        messages: [{ role: "user", content: "相手の言葉：「はじめまして。好きなお菓子はある？」\n\nさくらとして、表情つきで短く返事をしてください。" }]
    });
    if(r.ok){
        let p = parse_ai_text(r.text);
        $("set_msg").textContent = "さくら：" + (p ? p.text : r.text);
    }else{
        $("set_msg").textContent = "つながりませんでした：" + r.error;
    }
}

function close_settings()
{
    if(settings_from == "game"){
        show_screen("");
    }else{
        show_screen("title");
    }
}


//---- はじめる ----
function start_new()
{
    st = new_state();
    show_screen("");
    goto_node("start");
}

function continue_game()
{
    st = save.state;
    if(!st.log){
        st.log = [];
    }
    show_screen("");
    //途中のノードの最初から
    goto_node(st.node);
}

async function to_title()
{
    if(st){
        await write_save();
    }
    clearInterval(type_timer);
    waiting = "none";
    $("free").classList.add("hidden");
    $("choices").innerHTML = "";
    refresh_title();
    show_screen("title");
}


async function init()
{
    await load_imgs();
    settings = await window.api.get_settings();
    let s = await window.api.get_save();
    if(s){
        save = s;
        if(!save.endings){
            save.endings = [];
        }
    }

    $("box").addEventListener("click", on_next);
    $("chara").addEventListener("click", on_next);
    $("bg").addEventListener("click", on_next);
    document.addEventListener("keydown", (e) => {
        if(e.key == "Enter" && waiting == "free" && document.activeElement == $("free_input")){
            if(e.isComposing == false){
                send_free();
            }
            return;
        }
        if(e.key == "Enter" || e.key == " "){
            if(document.activeElement && document.activeElement.tagName == "INPUT"){
                return;
            }
            on_next();
        }
    });

    $("btn_new").addEventListener("click", start_new);
    $("btn_continue").addEventListener("click", continue_game);
    $("btn_settings").addEventListener("click", () => open_settings("title"));
    $("btn_endings").addEventListener("click", show_endings);
    $("btn_quit").addEventListener("click", () => window.close());
    $("endings_back").addEventListener("click", () => show_screen("title"));
    $("ending_back").addEventListener("click", to_title);

    $("free_send").addEventListener("click", send_free);
    $("free_skip").addEventListener("click", () => {
        if(waiting == "free"){
            end_free();
        }
    });

    $("menu_btn").addEventListener("click", () => $("menu").classList.toggle("hidden"));
    $("menu_back").addEventListener("click", () => $("menu").classList.add("hidden"));
    $("menu_settings").addEventListener("click", () => open_settings("game"));
    $("menu_title").addEventListener("click", to_title);

    let radios = document.querySelectorAll("input[name=ai]");
    for(let i=0;i<radios.length;i++){
        radios[i].addEventListener("change", dim_fields);
    }
    $("set_save").addEventListener("click", save_settings);
    $("set_test").addEventListener("click", test_ai);
    $("set_back").addEventListener("click", close_settings);
    $("gm_forget").addEventListener("click", async () => {
        settings = await window.api.set_settings({ forget_key: true });
        show_key_state();
        $("set_msg").textContent = "キーを消しました。";
    });

    refresh_title();
    show_screen("title");
}

init();
