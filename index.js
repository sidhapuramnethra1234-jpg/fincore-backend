const express = require('express');
require('dotenv').config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 5000;

let accounts = [];
let beneficiaries = [];
let transfers = [];

app.post('/api/v1/accounts', (req, res) => {
    const { name, email, initialBalance } = req.body;
    if (!name || !email) {
        return res.status(400).json({ error: 'Name and email are required' });
    }
    const newAccount = {
        id: `ACC_${Date.now()}`,
        name,
        email,
        balance: initialBalance || 0.0,
        createdAt: new Date().toISOString()
    };
    accounts.push(newAccount);
    res.status(201).json({ message: 'Account created successfully', data: newAccount });
});

app.post('/api/v1/beneficiaries', (req, res) => {
    const { accountId, beneficiaryName, accountNumber } = req.body;
    if (!accountId || !beneficiaryName || !accountNumber) {
        return res.status(400).json({ error: 'All beneficiary fields are required' });
    }
    const beneficiary = {
        id: `BEN_${Date.now()}`,
        accountId,
        beneficiaryName,
        accountNumber,
        addedAt: new Date().toISOString()
    };
    beneficiaries.push(beneficiary);
    res.status(201).json({ message: 'Beneficiary added successfully', data: beneficiary });
});

app.post('/api/v1/transfers', (req, res) => {
    const { sourceAccountId, targetAccountNumber, amount } = req.body;
    const sourceAccount = accounts.find(acc => acc.id === sourceAccountId);

    if (!sourceAccount) {
        return res.status(404).json({ error: 'Source account not found' });
    }
    if (sourceAccount.balance < amount) {
        return res.status(400).json({ error: 'Insufficient balance' });
    }

    sourceAccount.balance -= amount;
    const transfer = {
        id: `TRX_${Date.now()}`,
        sourceAccountId,
        targetAccountNumber,
        amount,
        status: 'SUCCESS',
        timestamp: new Date().toISOString()
    };
    transfers.push(transfer);
    res.status(201).json({ message: 'Transfer executed successfully', data: transfer });
});

app.get('/api/v1/statements/:accountId', (req, res) => {
    const { accountId } = req.params;
    const accountTransfers = transfers.filter(t => t.sourceAccountId === accountId);
    res.status(200).json({ accountId, transactions: accountTransfers });
});

app.listen(PORT, () => {
    console.log(`FinCore backend running on port ${PORT}`);
});