const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {
    get_settings: () => ipcRenderer.invoke("settings:get"),
    set_settings: (s) => ipcRenderer.invoke("settings:set", s),
    get_save: () => ipcRenderer.invoke("save:get"),
    set_save: (obj) => ipcRenderer.invoke("save:set", obj),
    ask_ai: (req) => ipcRenderer.invoke("ai:ask", req)
});
