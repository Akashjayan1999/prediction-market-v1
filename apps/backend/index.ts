import express from 'express';
import cors from 'cors';
import { middleware } from './middleware';
import { prisma } from 'db';
import { CreateOrderSchema } from './types/type';
const app = express();

app.use(express.json());
app.use(cors());

app.post("/buy",middleware, async (req, res) => {
    const {success,data} = CreateOrderSchema.safeParse(req.body);
    const userId: string = req.userId;
    if (!success) {
        return res.status(411).json({ error: "Invalid request body" });
    }
    
    await prisma.$transaction(async tx =>{
        const response = await tx.$queryRaw<{yesOrderbook: unknown, noOrderbook: unknown, id: string, totalQty: number}[]>`SELECT * FROM "Market" WHERE id=${data.marketId} FOR UPDATE;`;
        const userResponse = await tx.$queryRaw<{id: string, address: string, usdBalance: number}[]>`SELECT * FROM "User" WHERE id=${userId} FOR UPDATE;`;
        
        const market = response[0];
        const user = userResponse[0];

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }
        if (!market) {
            return res.status(404).json({ error: "Market not found" });
        }

        const yesOrderbook = JSON.parse(market.yesOrderbook as string);
        const noOrderbook = JSON.parse(market.noOrderbook as string);
        

        if (data.side == "yes") {
            const usd = data.price * data.quantity;
            if (user.usdBalance < usd) {
                return res.status(402).json({ error: "Insufficient balance" });
            }
        }

        


        tx.market.update({
            data:{
                title: "new title"
            },
            where:{
                id: data.marketId
            }
        })
    })
});

app.post("/sell",middleware, (req, res) => {
    res.status(200).json({ message: "Sell endpoint" });
});

app.post("/split",middleware, (req, res) => {
    res.status(200).json({ message: "Split endpoint" });
});

app.post("/merge",middleware, (req, res) => {});



app.get("/balance",middleware, (req, res) => {});

app.get("/positions",middleware, (req, res) => {});

app.post("/history",middleware, (req, res) => {});


app.listen(3000, () => {
    console.log("Server is running on port 3000");
});