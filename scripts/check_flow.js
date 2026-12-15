//流れのつながりを確かめる
const fs = require("fs");
const path = require("path");
const vm = require("vm");

let code = fs.readFileSync(path.join(__dirname, "..", "src", "scenario.js"), "utf8");
code += "\nthis.SCENARIO=SCENARIO; this.TOPICS=TOPICS;";
let box = {};
vm.runInNewContext(code, box);
const S = box.SCENARIO;
const EXS = ["normal", "smile", "happy", "surprised", "troubled", "sulky", "sad"];

let bad = 0;
function need(id, from)
{
    if(!S[id]){
        console.log("ない: " + id + " ←" + from);
        bad++;
    }
}

for(let id in S){
    let n = S[id];
    if(n.go){ need(n.go, id); }
    if(n.choices){
        for(let i=0;i<n.choices.length;i++){ need(n.choices[i].go, id); }
    }
    if(n.branch){
        for(let i=0;i<n.branch.length;i++){ need(n.branch[i].go, id); }
    }
    if(!n.go && !n.choices && !n.end && !n.hub){
        console.log("行き先なし: " + id);
        bad++;
    }
    let lines = n.lines || [];
    for(let i=0;i<lines.length;i++){
        let l = lines[i];
        if(l[0] == "sakura" && EXS.indexOf(l[2]) < 0){
            console.log("表情おかしい: " + id + " " + l[2]);
            bad++;
        }
    }
}
for(let i=0;i<box.TOPICS.length;i++){ need(box.TOPICS[i].go, "TOPICS"); }

if(bad == 0){
    console.log("だいじょうぶ（ノード " + Object.keys(S).length + "こ）");
}else{
    process.exit(1);
}
