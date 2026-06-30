import equipmentRequestModel from "../../models/EquipmentRequestModel.js";
import equipmentModel from "../../models/EquipmentModel.js";



export const getReturnTracking = async (req, res) => {
  try {

    const { page, limit , search,filter} = req.query;

    const mongoFilter = {};

    mongoFilter.status = {
      $in: ["taken", "returned"]
    };

   if (filter === "taken") {
    mongoFilter.status = "taken";
}

if(filter==="returned"){
    mongoFilter.status="returned";
}

    if (search) {
      mongoFilter.$or = [{
          patientName: { $regex: search, $options: "i"   }
        },
        {
          requestId: { $regex: search,  $options: "i"}
        }
      ];
    }
     const pageNumber = Number(page) > 0 ? Number(page) : 1;
    const limitValue = Number(limit) > 0 ? Number(limit) : 6;
    const skip = (pageNumber - 1) * limitValue;

    const requests = await equipmentRequestModel
      .find(mongoFilter)
      .populate("equipmentId", "name image")
      .populate("userId", "phoneNumber address")
      .sort({ takenDate: -1 });

   const today = new Date();
today.setHours(0, 0, 0, 0);

let data = requests.map((request) => {
  let remaining = "";
  let diff = 0;

  if (request.status === "returned") {
    remaining = "Returned";
  } else {
    const returnDate = new Date(request.expectedReturnDate);
    returnDate.setHours(0, 0, 0, 0);

    diff = Math.ceil(
      (returnDate - today) / (1000 * 60 * 60 * 24)
    );

    if (diff < 0) {
      remaining = "Overdue";
    } else if (diff === 0) {
      remaining = "Due Today";
    } else {
      remaining = `${diff}d left`;
    }
  }

  return {
    ...request.toObject(),
    remaining,
    remainingDays:
      request.status === "returned"
        ? 0
        : diff
  };
});

if (filter === "overdue") {
  data = data.filter(item => item.remaining === "Overdue");
}

if (filter === "dueToday") {
  data = data.filter(item => item.remaining === "Due Today");
}

const total = data.length;
const paginatedData = data.slice(
    skip,
    skip + limitValue
);


res.status(200).json({
  success: true,
  requests: paginatedData,
  total,
  page: pageNumber,
  pages: Math.ceil(total / limitValue),
});
  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }
};

export const getReturnDetails = async (req, res) => {

    try{

        const request = await equipmentRequestModel
        .findById(req.params.id)
        .populate("equipmentId")
        .populate("userId");

        if(!request){
            return res.status(404).json({
                success:false,
                message:"Request not found"
            });
        }

        res.status(200).json({
            success:true,
            request
        });

    }catch(error){

        res.status(500).json({
            success:false,
            message:error.message
        });

    }

}

export const markReturned = async (req, res) => {
  try {
    const { id } = req.params;

    const request = await equipmentRequestModel.findById(id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found",
      });
    }

    if (request.status !== "taken") {
      return res.status(400).json({
        success: false,
        message: "Equipment is already returned.",
      });
    }

    request.status = "returned";
    request.returnedDate = new Date();

    await request.save();

    await equipmentModel.findByIdAndUpdate(request.equipmentId, {
      $inc: { availableStock: 1 },
    });

    res.status(200).json({
      success: true,
      message: "Equipment returned successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getReturnStats = async (req, res) => {

    try{

        const today = new Date();

        today.setHours(0,0,0,0);

        const endToday = new Date(today);

        endToday.setHours(23,59,59,999);

        const week = new Date();

        week.setDate(week.getDate()+7);

        const totalActive = await equipmentRequestModel.countDocuments({
            status:"taken"
        });

        const dueToday = await equipmentRequestModel.countDocuments({
            status:"taken",
            expectedReturnDate:{
                $gte:today,
                $lte:endToday
            }
        });

        const overdue = await equipmentRequestModel.countDocuments({
            status:"taken",
            expectedReturnDate:{
                $lt:today
            }
        });

        const expectedWeek = await equipmentRequestModel.countDocuments({
            status:"taken",
            expectedReturnDate:{
                $gte:today,
                $lte:week
            }
        });

        res.status(200).json({
            success:true,
            stats:{
                totalActive,
                dueToday,
                overdue,
                expectedWeek
            }
        });

    }catch(error){

        res.status(500).json({
            success:false,
            message:error.message
        });

    }

}