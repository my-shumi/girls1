//仮の絵をつくる あとでGeminiの絵に差しかえる
//assets/sakura/<表情>.png を置けばそっちが優先
const fs = require("fs");
const path = require("path");

const out_dir = path.join(__dirname, "..", "assets");

const faces = {
    normal:    { name: "ふつう",       brow: "flat",  eye: "open",  mouth: "line" },
    smile:     { name: "ちょっと笑う", brow: "soft",  eye: "soft",  mouth: "smile" },
    happy:     { name: "うれしい",     brow: "up",    eye: "shine", mouth: "open_smile" },
    surprised: { name: "びっくり",     brow: "high",  eye: "round", mouth: "o" },
    troubled:  { name: "こまる",       brow: "worry", eye: "away",  mouth: "wavy" },
    sulky:     { name: "むすっ",       brow: "angry", eye: "half",  mouth: "pout" },
    sad:       { name: "かなしい",     brow: "worry", eye: "down",  mouth: "down" }
};

function brow(type)
{
    let l, r;
    if(type == "flat"){ l = "M232 318 L282 314"; r = "M318 314 L368 318"; }
    else if(type == "soft"){ l = "M232 318 Q257 308 282 314"; r = "M318 314 Q343 308 368 318"; }
    else if(type == "up"){ l = "M232 312 Q257 300 282 308"; r = "M318 308 Q343 300 368 312"; }
    else if(type == "high"){ l = "M232 300 Q257 288 282 296"; r = "M318 296 Q343 288 368 300"; }
    else if(type == "worry"){ l = "M232 312 L282 302"; r = "M318 302 L368 312"; }
    else{ l = "M232 306 L282 318"; r = "M318 318 L368 306"; }//angry
    return `<path d="${l}" stroke="#3b2a2e" stroke-width="5" fill="none"/><path d="${r}" stroke="#3b2a2e" stroke-width="5" fill="none"/>`;
}

function one_eye(cx, type)
{
    let cy = 350;
    if(type == "soft"){
        return `<path d="M${cx-24} ${cy} Q${cx} ${cy-16} ${cx+24} ${cy}" stroke="#3b2a2e" stroke-width="5" fill="none"/>`;
    }
    if(type == "half"){
        return `<ellipse cx="${cx}" cy="${cy+4}" rx="20" ry="10" fill="#5a3d5c"/><path d="M${cx-26} ${cy-4} L${cx+26} ${cy-4}" stroke="#3b2a2e" stroke-width="6"/>`;
    }
    let ry = 22, dy = 0, dx = 0;
    if(type == "round"){ ry = 26; }
    if(type == "away"){ dx = 8; }
    if(type == "down"){ dy = 6; ry = 18; }
    let s = `<ellipse cx="${cx}" cy="${cy}" rx="20" ry="${ry}" fill="#fff" stroke="#3b2a2e" stroke-width="3"/>`;
    s += `<ellipse cx="${cx+dx}" cy="${cy+dy}" rx="13" ry="${ry-6}" fill="#5a3d5c"/>`;
    s += `<circle cx="${cx+dx-5}" cy="${cy+dy-7}" r="4" fill="#fff"/>`;
    if(type == "shine"){
        s += `<circle cx="${cx+dx+5}" cy="${cy+dy+5}" r="2.5" fill="#fff"/>`;
    }
    if(type == "down"){
        s += `<path d="M${cx-22} ${cy-12} L${cx+22} ${cy-12}" stroke="#3b2a2e" stroke-width="5"/>`;
    }
    return s;
}

function mouth(type)
{
    let c = "#a8505f";
    if(type == "line"){ return `<path d="M285 418 L315 418" stroke="${c}" stroke-width="4"/>`; }
    if(type == "smile"){ return `<path d="M284 414 Q300 424 316 414" stroke="${c}" stroke-width="4" fill="none"/>`; }
    if(type == "open_smile"){ return `<path d="M282 412 Q300 438 318 412 Z" fill="${c}"/>`; }
    if(type == "o"){ return `<ellipse cx="300" cy="420" rx="9" ry="12" fill="${c}"/>`; }
    if(type == "wavy"){ return `<path d="M284 420 Q292 414 300 420 Q308 426 316 420" stroke="${c}" stroke-width="4" fill="none"/>`; }
    if(type == "pout"){ return `<path d="M288 422 Q300 412 312 422" stroke="${c}" stroke-width="4" fill="none"/>`; }
    return `<path d="M286 424 Q300 412 314 424" stroke="${c}" stroke-width="4" fill="none"/>`;//down
}

function make_sakura(key, f)
{
    let extra = "";
    if(key == "troubled"){
        extra = `<path d="M392 300 q8 14 0 22 q-8 -8 0 -22" fill="#9fc7e8"/>`;
    }
    if(key == "smile" || key == "happy"){
        extra = `<ellipse cx="238" cy="392" rx="18" ry="8" fill="#f0a5b5" opacity="0.6"/><ellipse cx="362" cy="392" rx="18" ry="8" fill="#f0a5b5" opacity="0.6"/>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 900" width="600" height="900">
<!-- 仮の絵 さくら ${f.name} -->
<path d="M150 880 L150 230 Q150 120 300 110 Q450 120 450 230 L450 880 Z" fill="#4a3038"/>
<path d="M120 900 Q130 640 300 610 Q470 640 480 900 Z" fill="#b9d3e6"/>
<path d="M120 900 Q128 650 240 620 L262 900 Z" fill="#e88aa8"/>
<path d="M480 900 Q472 650 360 620 L338 900 Z" fill="#e88aa8"/>
<rect x="272" y="480" width="56" height="140" fill="#f6dccd"/>
<ellipse cx="300" cy="360" rx="112" ry="140" fill="#f6dccd"/>
<path d="M188 330 Q190 200 300 196 Q410 200 412 330 Q380 250 330 244 Q300 290 240 262 Q206 290 188 330 Z" fill="#4a3038"/>
${brow(f.brow)}
${one_eye(255, f.eye)}
${one_eye(345, f.eye)}
<path d="M300 372 L296 392" stroke="#d9b3a3" stroke-width="3"/>
${mouth(f.mouth)}
${extra}
<rect x="0" y="0" width="600" height="48" fill="#141a2e" opacity="0.7"/>
<text x="300" y="34" font-size="26" text-anchor="middle" fill="#e8e6ef" font-family="Yu Gothic UI, Meiryo, sans-serif">仮の絵：${f.name}</text>
</svg>
`;
}

function make_bg(name)
{
    let room = name == "danwa";
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900" preserveAspectRatio="xMidYMid slice">
<!-- 仮の背景 ${room ? "談話室" : "病室"} -->
<rect width="1600" height="900" fill="#1b2238"/>
<rect y="640" width="1600" height="260" fill="#232b44"/>
<rect x="${room ? 980 : 160}" y="110" width="440" height="360" fill="#0b0f1c" stroke="#3a4466" stroke-width="10"/>
<line x1="${room ? 1200 : 380}" y1="110" x2="${room ? 1200 : 380}" y2="470" stroke="#3a4466" stroke-width="8"/>
<circle cx="${room ? 1300 : 270}" cy="200" r="34" fill="#e8e6ef" opacity="0.85"/>`;
    if(room){
        s += `
<rect x="160" y="560" width="520" height="24" fill="#2f3854"/>
<rect x="200" y="584" width="20" height="140" fill="#2f3854"/>
<rect x="620" y="584" width="20" height="140" fill="#2f3854"/>
<rect x="1460" y="520" width="60" height="120" fill="#2f3854"/>
<ellipse cx="1490" cy="500" rx="60" ry="50" fill="#4f7a58"/>`;
    }else{
        s += `
<rect x="900" y="420" width="600" height="60" fill="#d8dde8"/>
<rect x="900" y="480" width="600" height="200" fill="#c4cbd9"/>
<rect x="760" y="430" width="100" height="250" fill="#2f3854"/>
<rect x="790" y="370" width="44" height="58" fill="#e8e6ef" stroke="#3a4466" stroke-width="4"/>`;
    }
    s += `
<text x="40" y="60" font-size="26" text-anchor="start" fill="#9aa0b8" font-family="Yu Gothic UI, Meiryo, sans-serif">仮の背景：${room ? "夜の談話室" : "夜の病室"}</text>
</svg>
`;
    return s;
}


fs.mkdirSync(path.join(out_dir, "sakura"), { recursive: true });
fs.mkdirSync(path.join(out_dir, "bg"), { recursive: true });
for(let key in faces){
    fs.writeFileSync(path.join(out_dir, "sakura", key + ".svg"), make_sakura(key, faces[key]), "utf8");
}
fs.writeFileSync(path.join(out_dir, "bg", "danwa.svg"), make_bg("danwa"), "utf8");
fs.writeFileSync(path.join(out_dir, "bg", "byoushitsu.svg"), make_bg("byoushitsu"), "utf8");
console.log("仮の絵できた");
