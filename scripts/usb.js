//USBに入れる  npm run usb -- E
//E:\girls1\app に本体、E:\girls1\data に設定とセーブ
const fs = require("fs");
const path = require("path");

function get_target()
{
    let arg = process.argv[2];
    if(!arg){
        console.log("USBのドライブ文字をつけてください。例： npm run usb -- E");
        process.exit(1);
    }
    //E だけならドライブ
    if(/^[A-Za-z]:?$/.test(arg)){
        return arg[0].toUpperCase() + ":\\girls1";
    }
    return path.join(arg, "girls1");
}

function write_bat(dir)
{
    let bat = "@echo off\r\nstart \"\" \"%~dp0app\\girls1.exe\"\r\n";
    fs.writeFileSync(path.join(dir, "girls1を起動.bat"), bat, "ascii");
}

async function main()
{
    let target = get_target();
    let root = path.join(__dirname, "..");
    let usb_root = path.dirname(target);
    if(fs.existsSync(usb_root) == false){
        console.log(usb_root + " が見つかりません。USBがささってるか見てください。");
        process.exit(1);
    }

    console.log("つくってます……");
    const { packager } = require("@electron/packager");
    let out = await packager({
        dir: root,
        out: path.join(root, "dist"),
        name: "girls1",
        platform: "win32",
        arch: "x64",
        overwrite: true,
        asar: true,
        prune: true,
        ignore: [/^\/node_modules($|\/)/, /^\/dist($|\/)/, /^\/data($|\/)/, /^\/docs($|\/)/, /^\/design($|\/)/, /^\/build($|\/)/, /^\/scripts($|\/)/, /^\/\.git/]
    });
    let built = out[0];
    //console.log(built);

    let app_dir = path.join(target, "app");
    fs.mkdirSync(target, { recursive: true });
    //前のappだけ消す dataは残す !!
    if(fs.existsSync(app_dir)){
        if(fs.existsSync(path.join(app_dir, "girls1.exe")) == false){
            console.log(app_dir + " に知らないものが入ってるので止めます。");
            process.exit(1);
        }
        fs.rmSync(app_dir, { recursive: true, force: true });
    }
    fs.cpSync(built, app_dir, { recursive: true });
    fs.mkdirSync(path.join(target, "data"), { recursive: true });
    write_bat(target);

    console.log("できた！ " + target);
    console.log("「girls1を起動.bat」をダブルクリックで起動します。");
}

main().catch((e) => {
    console.log("失敗しました：" + e.message);
    process.exit(1);
});
