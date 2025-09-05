const fs = require("fs");

// BigInt-safe Lagrange interpolation at x=0
function lagrangeInterpolationBigInt(shares) {
  let secret = 0n;

  for (let i = 0; i < shares.length; i++) {
    let xi = BigInt(shares[i].x);
    let yi = shares[i].y;

    let numerator = 1n;
    let denominator = 1n;

    for (let j = 0; j < shares.length; j++) {
      if (i !== j) {
        let xj = BigInt(shares[j].x);
        numerator *= -xj;           // (0 - xj)
        denominator *= xi - xj;     // (xi - xj)
      }
    }

    secret += yi * numerator / denominator;
  }

  return secret;
}

// Convert base-n string to BigInt
function convertToDecimal(value, base) {
  return BigInt(parseInt(value, base));
}

// Main function
function solve(filename) {
  const data = JSON.parse(fs.readFileSync(filename, "utf8"));

  const n = data.keys.n;
  const k = data.keys.k;

  // Parse shares
  let shares = [];
  Object.keys(data).forEach((key) => {
    if (key !== "keys") {
      const x = parseInt(key);
      const base = parseInt(data[key].base);
      const value = data[key].value;
      const y = convertToDecimal(value, base);
      shares.push({ x, y });
    }
  });

  shares.sort((a, b) => a.x - b.x);

  // Use first k shares
  const firstK = shares.slice(0, k);
  const secret = lagrangeInterpolationBigInt(firstK);

  console.log("File:", filename);
  console.log("Secret =", secret.toString());

  // Detect wrong shares
  let wrongShares = [];
  shares.forEach((share) => {
    let xi = BigInt(share.x);
    let numerator, denominator;
    let yCalc = 0n;

    for (let i = 0; i < firstK.length; i++) {
      let xi_i = BigInt(firstK[i].x);
      let yi_i = firstK[i].y;

      numerator = 1n;
      denominator = 1n;

      for (let j = 0; j < firstK.length; j++) {
        if (i !== j) {
          let xj = BigInt(firstK[j].x);
          numerator *= xi - xj;
          denominator *= xi_i - xj;
        }
      }

      yCalc += yi_i * numerator / denominator;
    }

    if (yCalc !== share.y) wrongShares.push(share.x);
  });

  if (wrongShares.length > 0) {
    console.log("Wrong share(s) at x =", wrongShares.join(", "));
  } else {
    console.log("All shares are correct.");
  }

  console.log("-------------------------");
}

// Run testcases
solve("testcase1.json");
solve("testcase2.json");
