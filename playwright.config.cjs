const ledger=process.env.VITE_LEDGER==='server'
module.exports={
 webServer:{command:ledger?'node server.cjs':'node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4187 --strictPort',env:{MATCHPAWS_DB:':memory:'},url:'http://127.0.0.1:4187',reuseExistingServer:false},
 use:{launchOptions:{args:["--enable-unsafe-swiftshader"],executablePath:process.env.TEST_CHROME}}
}

