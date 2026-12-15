document.addEventListener("DOMContentLoaded", () => {

    const testButton = document.getElementById("testButton");
    const status = document.getElementById("status");

    testButton.addEventListener("click", () => {
        status.textContent = "TCBox Calculator 啟動成功！";
    });

    console.log("TCBox Calculator initialized.");

});
