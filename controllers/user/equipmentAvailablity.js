import equipmentModel from "../../models/EquipmentModel.js";
import equipmentRequestModel from "../../models/EquipmentRequestModel.js";

export const getEquipmentAvailability = async (req, res) => {
  try {
    const { id } = req.params;

    const equipment = await equipmentModel.findById(id);

    if (!equipment) {
      return res.status(404).json({
        success: false,
        message: "Equipment not found",
      });
    }

    const requests = await equipmentRequestModel.find({
      equipmentId: id,
      status: { $in: ["approved", "taken"] }},
      {

        takenDate:1,
        expectedReturnDate:1,
        _id:0
      }
    );

    res.status(200).json({
      success: true,
      totalStock: equipment.totalStock,bookings:requests
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};