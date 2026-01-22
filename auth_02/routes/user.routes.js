import express from 'express';
import db from '../src/index.js';
import { usersTable, userSession } from '../src/db/schema.js';
import {eq} from 'drizzle-orm';
import {randomBytes, createHmac} from 'node:crypto';
import { smallserial } from 'drizzle-orm/pg-core';


const router = express.Router();

router.patch('/', async(req, res)=>{
    const user = req.user;
    if(!user)
    {
        return res.status(401).json({error: "You are not logged in."});
    }
    const {name} = req.body;
    
    await db.update(usersTable).set({name}).where(eq(usersTable.id, user.userId));

    return res.status(200).json({status: 'Success'});
    
})

router.get('/', async(req, res) => {

    const user = req.user;
    if(!user)
    {
        return res.status(401).json({error: "You are not logged in."});
    }
    return res.json({user});

});

router.post('/signup', async(req, res)=>{
    const {name, email, password} = req.body;
    const [existingUser] = await db
        .select({
            email: usersTable.email,
        })
        .from(usersTable)
        .where(table=>eq(table.email, email));
    //console.log(existingUser['email']);
    if(existingUser){
        return res
        .status(400).
        json({error: `User with email: ${email}, already exists.`});
    
    }
    const salt = randomBytes(256).toString('hex');
    const hashedPassword = createHmac('sha256', salt).update(password).digest('hex');

    const [user] = await db.insert(usersTable).values({
        name,
        email,
        password: hashedPassword,
        salt
    })
    .returning({id: usersTable.id});

    return res.status(201).json({status: 'success', user: user.id});
});

router.post('/login', async(req, res)=>{
    const{email, password} = req.body;
    const [userExist] = await db
        .select({
            id: usersTable.id,
            email: usersTable.email,
            password: usersTable.password,
            salt: usersTable.salt
        })
        .from(usersTable)
        .where(table=>eq(table.email, email));
    //console.log(userExist['email']);
    if(userExist)
    {
        const  salt = userExist['salt'];
        const hashedPassword = userExist['password'] ;
        
        if(hashedPassword===createHmac('sha256', salt).update(password).digest('hex'))
        {
            // Generating session for user.

            const [session] = await db.insert(userSession).values({
                userId: userExist.id,
            }).returning({id: userSession.id});

            return res.status(201).json({sucess:"Successfully login.", sessionId: session.id});
        }
        else {
        return res.status(400).json({error: "Incorrect password..."});
    }

    }
    else {
        return res.status(400).json({error: "User doesn't exist."});
    }
})





export default router;
