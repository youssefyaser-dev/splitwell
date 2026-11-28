# splitwell

Add the things your group paid for, choose who shared each cost, and splitwell shows each person's balance plus the shortest list of payments that settles everything.

![Light theme](docs/screenshots/light.png)
![Dark theme](docs/screenshots/dark.png)

## Notes

- All maths is in integer cents. Uneven splits hand the leftover cents to the largest fractional remainders, so shares always add up exactly.
- Settling matches the biggest creditor with the biggest debtor until balances are clear, which gives at most one payment fewer than the number of people with a non-zero balance.
- Expenses can exclude the payer and can be split among any subset, with optional weights in `shares()`.
- No dependencies, no build step. The sample trip data is made up.

## Run

```
npm start      # http://localhost:8831
npm test       # 15 tests, node:test
```

Logic is in `src/split.js`. MIT licensed.
