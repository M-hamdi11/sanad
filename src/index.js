import express from 'express'
import cors from 'cors'
import "dotenv/config";
import { globalerror } from './middllewares/globalerr.js'
import auth_router from './modules/auth/providerauth/providerauthrouter.js'
import provider_router from './modules/providers/providerrouter.js'
import client_router from "./modules/client/clientrouter.js"
import client_auth_router from './modules/auth/clientauth/clientauthrouter.js'
import category_router from './modules/categories/categoryrouter.js'
import { mongoconnect } from './config/databaseconnection.js';
import { redisconnect } from './config/redisconnection.js';
const app = express()
app.use(cors())
app.use(express.json())

app.use('/auth', auth_router)
app.use('/auth', client_auth_router)
app.use('/providers', provider_router)
app.use('/categories', category_router)
app.use('/clients', client_router)




app.use(globalerror)

app.listen(process.env.PORT, async () => {

    console.log("server run suuccessfully")

    await mongoconnect()
    await redisconnect()

})