import LocalLine from "../model/LocalLine.js";
import LineService from "../service/LineService.js";

export default class LocalLineService {
    static async syncLines() {
        try {
            const cloudlines = await LineService.getAllLines();

            for (const line of cloudlines) {
                await LocalLine.findOneAndUpdate(
                    { id: line.id },
                    {
                        id: line.id,
                        line_name: line.line_name,
                        line_master: line.line_master,
                        vehicle_type: line.vehicle_type,
                        vehicle_number: line.vehicle_number,
                        vehicle: line.vehicle,
                        amount_per_kg: line.amount_per_kg,
                        starting_amount: line.starting_amount,
                        intial_leaf_count: line.intial_leaf_count,
                        maximum_amount: line.maximum_amount,
                        bank_account: line.bank_account,
                        amount_to_be_credited_monthly: line.amount_to_be_credited_monthly,
                        created_at: line.created_at,
                        updated_at: line.updated_at,
                        status: line.status,
                        is_deleted: line.is_deleted,
                        createdAt: line.createdAt,
                        updatedAt: line.updatedAt,
                    },
                    { upsert: true, new: true }
                );
            }

            console.log("Local lines collection synced with cloud data.");
        } catch (error) {
            console.error("Failed to sync lines locally:", error.message);
        }
    }

    static async getAllLines() {
        return LocalLine.find().lean();
    }

    static async getLineById(id) {
        return LocalLine.findOne({ id: id }).lean();
    }
}