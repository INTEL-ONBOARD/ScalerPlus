import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class WeightController {
    constructor() {
        this.weightPath = path.resolve(__dirname, "../../../weight_value.json");
        this.latestWeightData = { value: "0", stable: "false" };

        try {
            const data = fs.readFileSync(this.weightPath, "utf-8");
            this.latestWeightData = JSON.parse(data);
        } catch (err) {
            console.error("Cannot read initial weight file:", err);
        }
    }

    streamWeight(req, res) {
        res.setHeader("Content-Type", "text/event-stream");
        res.setHeader("Cache-Control", "no-cache");
        res.setHeader("Connection", "keep-alive");

        res.write(`data: ${JSON.stringify(this.latestWeightData)}\n\n`);

        // Watch file for changes
        const watcher = fs.watch(this.weightPath, (eventType) => {
            if (eventType === "change") {
                try {
                    const data = fs.readFileSync(this.weightPath, "utf-8");
                    this.latestWeightData = JSON.parse(data);
                    res.write(`data: ${JSON.stringify(this.latestWeightData)}\n\n`);
                } catch (err) {
                    console.error("Error reading weight file:", err);
                }
            }
        });

        // Clean up on client disconnect
        req.on("close", () => {
            watcher.close();
            res.end();
        });
    }
}

export default new WeightController();
