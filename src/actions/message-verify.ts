import { keccak256, toHex } from "viem";

import { makeApplication } from "../boot.js";
import { makeIdentityFactories, loadConfig } from "./utils.js";

const main = async () => {
    const config = loadConfig();
    const app = await makeApplication();

    console.log("Message: ", config.message.message);
    console.log("Public Key: ", config.message.publicKey);
    console.log("Signature: ", config.message.signature);

    const { signatureFactory } = makeIdentityFactories(app);

    // The verifier only accepts recovery ids 0 and 1, while Ethereum-style signatures encode them as 27 and 28.
    const v = parseInt(config.message.signature.slice(128), 16);

    const isValidSignature = await signatureFactory.verifyRecoverable(
        {
            r: config.message.signature.slice(0, 64),
            s: config.message.signature.slice(64, 128),
            v: v >= 27 ? v - 27 : v,
        },
        Buffer.from(keccak256(toHex(config.message.message)).slice(2), "hex"),
        Buffer.from(config.message.publicKey, "hex"),
    );

    console.log("Message verified: " + isValidSignature);
};

if (import.meta.url === `file://${process.argv[1]}`) {
    main();
}
