let bitcoinData = [];


// Load historical Bitcoin prices
async function loadBitcoinData() {
    try {
        const response = await fetch("data/btc.csv");

        if (!response.ok) {
            throw new Error("HTTP error: " + response.status);
        }

        const text = await response.text();

        const lines = text
            .trim()
            .split(/\r?\n/)
            .filter(line => line.trim() !== "");

        bitcoinData = lines
            .slice(1)
            .map(line => {
                const [date, price] = line.split(",");

                return {
                    date: date.trim(),
                    price: Number(price)
                };
            })
            .filter(entry =>
                entry.date &&
                Number.isFinite(entry.price) &&
                entry.price > 0
            );

        if (bitcoinData.length === 0) {
            throw new Error("No valid Bitcoin price data found.");
        }

        console.log("Bitcoin data loaded:", bitcoinData);

    } catch (error) {
        console.error("Failed to load Bitcoin data:", error);

        alert(
            "Historical Bitcoin price data could not be loaded. " +
            "Please try again later."
        );
    }
}


// Find the closest available Bitcoin price
// on or after the requested date
function getBitcoinPrice(date) {

    for (const entry of bitcoinData) {

        if (entry.date >= date) {
            return entry;
        }

    }

    return null;
}


// Add one month to a date
function addOneMonth(date, originalDay) {

    const year = date.getFullYear();
    const month = date.getMonth() + 1;

    // Last day of the target month
    const lastDay =
        new Date(year, month + 1, 0).getDate();

    const targetDay =
        Math.min(originalDay, lastDay);

    return new Date(
        year,
        month,
        targetDay
    );
}


// Format date as YYYY-MM-DD
function formatDate(date) {

    return date.toISOString().split("T")[0];

}


// Calculate DCA
function calculateDCA() {

    const initialInvestment =
        Number(document.getElementById("initialInvestment").value);

    const monthlyInvestment =
        Number(document.getElementById("monthlyInvestment").value);

    const startDate =
        document.getElementById("startDate").value;

    const endDate =
        document.getElementById("endDate").value;


    // Validate dates

    if (!startDate || !endDate) {

        alert("Please select both dates.");

        return;
    }


    if (startDate >= endDate) {

        alert("Ending date must be after starting date.");

        return;
    }


    // Validate investments

    if (
        !Number.isFinite(initialInvestment) ||
        initialInvestment < 0
    ) {

        alert("Initial investment must be zero or greater.");

        return;
    }


    if (
        !Number.isFinite(monthlyInvestment) ||
        monthlyInvestment <= 0
    ) {

        alert("Monthly investment must be greater than zero.");

        return;
    }


    // Make sure historical data is available

    if (bitcoinData.length === 0) {

        alert(
            "Bitcoin price data is not available yet. " +
            "Please wait a moment and try again."
        );

        return;
    }


    let btcAccumulated = 0;
    let totalInvested = 0;

    let transactions = [];


    let purchaseDate =
    new Date(startDate + "T00:00:00");

const originalDay =
    purchaseDate.getDate();


    const finalDate =
        new Date(endDate + "T00:00:00");


    // Initial investment

    if (initialInvestment > 0) {

        const entry =
            getBitcoinPrice(startDate);


        if (!entry) {

            alert(
                "No Bitcoin price is available on or after the starting date."
            );

            return;
        }


        const btcBought =
            initialInvestment / entry.price;


        btcAccumulated += btcBought;

        totalInvested += initialInvestment;


        transactions.push({

            date: entry.date,

            price: entry.price,

            investment: initialInvestment,

            btcBought: btcBought,

            btcTotal: btcAccumulated

        });

    }


    // Monthly DCA purchases

    while (purchaseDate <= finalDate) {

        const dateString =
            formatDate(purchaseDate);


        const entry =
            getBitcoinPrice(dateString);


        if (!entry) {
            break;
        }


        const btcBought =
            monthlyInvestment / entry.price;


        btcAccumulated += btcBought;

        totalInvested += monthlyInvestment;


        transactions.push({

            date: entry.date,

            price: entry.price,

            investment: monthlyInvestment,

            btcBought: btcBought,

            btcTotal: btcAccumulated

        });


        purchaseDate =
    addOneMonth(purchaseDate, originalDay);

    }


    // Find price at the ending date

    const finalEntry =
        getBitcoinPrice(endDate);


    if (!finalEntry) {

        alert(
            "No Bitcoin price is available on or after the ending date."
        );

        return;
    }


    const currentPrice =
        finalEntry.price;


    const currentValue =
        btcAccumulated * currentPrice;


    const profit =
        currentValue - totalInvested;


    const returnPercentage =
        totalInvested > 0
            ? (profit / totalInvested) * 100
            : 0;


    // Display results

    document.getElementById("totalInvested").textContent =
        formatEuro(totalInvested);


    document.getElementById("btcAccumulated").textContent =
        btcAccumulated.toFixed(6) + " BTC";


    document.getElementById("currentValue").textContent =
        formatEuro(currentValue);


    document.getElementById("profit").textContent =
        formatEuro(profit);


    document.getElementById("returnPercentage").textContent =
        returnPercentage.toFixed(2) + "%";


    // Display transactions

    const transactionsBody =
        document.getElementById("transactionsBody");


    transactionsBody.innerHTML = "";


    for (const transaction of transactions) {

        const row =
            document.createElement("tr");


        row.innerHTML = `

            <td>${transaction.date}</td>

            <td>
                ${formatEuro(transaction.price)}
            </td>

            <td>
                ${formatEuro(transaction.investment)}
            </td>

            <td>
                ${transaction.btcBought.toFixed(6)} BTC
            </td>

            <td>
                ${transaction.btcTotal.toFixed(6)} BTC
            </td>

        `;


        transactionsBody.appendChild(row);

    }


    console.log({

        btcAccumulated,

        totalInvested,

        currentValue,

        profit,

        returnPercentage

    });

}


// Format euros

function formatEuro(value) {

    return value.toLocaleString("en-US", {

        style: "currency",

        currency: "EUR"

    });

}


// Button

document
    .getElementById("calculateButton")
    .addEventListener("click", calculateDCA);


// Load data

loadBitcoinData();
