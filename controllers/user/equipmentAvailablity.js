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
      status: { $in: ["approved", "taken"] },
    });

    const availableDates = [];

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    
    for (let i = 0; i < 30; i++) {
      const currentDate = new Date(today);
      currentDate.setDate(today.getDate() + i);

      const bookedCount = requests.filter((request) => {
        if (!request.takenDate || !request.expectedReturnDate) {
          return false;
        }

        const takenDate = new Date(request.takenDate);
        const returnDate = new Date(request.expectedReturnDate);

        takenDate.setHours(0, 0, 0, 0);
        returnDate.setHours(0, 0, 0, 0);

        return (
          currentDate >= takenDate &&
          currentDate <= returnDate
        );
      }).length;

    if (bookedCount < equipment.totalStock) {
  const dateString = `${currentDate.getFullYear()}-${String(
    currentDate.getMonth() + 1
  ).padStart(2, "0")}-${String(
    currentDate.getDate()
  ).padStart(2, "0")}`;

  availableDates.push(dateString);
}
    }

    return res.status(200).json({
      success: true,
      totalStock: equipment.totalStock,
      nextAvailableDate:
        availableDates.length > 0
          ? availableDates[0]
          : null,
      availableDates,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};