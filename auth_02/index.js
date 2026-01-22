import express from 'express'
import db from './src/index.js';
import { usersTable, userSession } from './src/db/schema.js';
import {eq} from 'drizzle-orm';
import userRouter from './routes/user.routes.js'

const app = express();
const PORT = process.env.PORT ?? 8000;

app.use(express.json());

app.use(async(req, res, next)=>{
  const sessionId = req.headers['session-id'];
  if(!sessionId){
    return next();
  }

  const[data]= await db
  .select({
    sessionId: userSession.id,
    //Id:usersTable.id,
    userId: userSession.userId,
    name: usersTable.name,
    email: usersTable.email,
    })
    .from(userSession)
    .rightJoin(usersTable, eq(usersTable.id, userSession.userId))
    .where(eq(userSession.id, sessionId));

    if(!data) {
        return next();
    }

    req.user = data;
    next();
})

app.get('/', (req, res)=>{
    return res.json({status: "Server is Up and running."});
})

app.use('/user', userRouter);

app.listen(PORT, ()=>{console.log(`Server is Running, on port: ${PORT}`)});