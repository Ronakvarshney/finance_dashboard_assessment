const { InitializeApp } = require("./bootstrap");
const config = require("./core/config");


const startServer = async()=>{
    
    const app = await InitializeApp();

    app.listen(config.port , ()=>{
        console.log(`server is running on ${config.port}`);
    })
}


startServer();