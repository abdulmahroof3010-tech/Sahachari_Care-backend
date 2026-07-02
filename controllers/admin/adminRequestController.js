import { populate } from "dotenv";
import equipmentModel from "../../models/EquipmentModel.js";
import equipmentRequestModel from "../../models/EquipmentRequestModel.js";
import { sendEmail } from "../../service/emailService.js";

export const createRequest = async (req, res) => {
  try {
    const {
      patientName,
      phoneNumber,
      address,
      equipmentId,
      expectedReturnDate,
      reason,
      handOverImmediately,
      providedBy,
      takenBy,
    } = req.body;

    const equipment = await equipmentModel.findById(equipmentId);

    if (!equipment) {
      return res
        .status(404)
        .json({ success: false, message: "Equipment not found" });
    }

    if (equipment.availableStock <= 0) {
      return res
        .status(400)
        .json({ success: false, message: "Equipment is unavailable" });
    }

    const requestData = {
      patientName,
      phoneNumber,
      address,
      equipmentId,
      expectedReturnDate,
      reason,
    };
    if (handOverImmediately && (!providedBy || !takenBy)) {
      return res.status(400).json({
        success: false,
        message: "Provided By and Taken By are required",
      });
    }

    if (handOverImmediately) {
      requestData.status = "taken";
      requestData.takenDate = new Date();
      requestData.providedBy = providedBy;
      requestData.takenBy = takenBy;
    } else {
      requestData.status = "pending";
    }
    requestData.requestId = `REQ-${Date.now()}`;

    const request = await equipmentRequestModel.create(requestData);

    if (handOverImmediately) {
      equipment.availableStock -= 1;
      await equipment.save();
    }

    res
      .status(201)
      .json({ success: true, message: "Request created succfully", request });
  } catch (e) {
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const getAllRequest = async (req, res) => {
  try {
    const { status, page, limit, search } = req.query;

    let filter = {};

    if (status) {
      filter.status = status;
    }

    if (search) {
      filter.$or = [
        { requestId: { $regex: search, $options: "i" } },
        { patientName: { $regex: search, $options: "i" } },
      ];
    }

    const pageNumber = Number(page) > 0 ? Number(page) : 1;
    const limitValue = Number(limit) > 0 ? Number(limit) : 6;
    const skip = (pageNumber - 1) * limitValue;

    const requests = await equipmentRequestModel
      .find(filter)
      .populate("equipmentId", "name category")
      .populate("userId", "name phoneNumber address")
      .skip(skip)
      .limit(limitValue)
      .sort({ createdAt: -1 })
      .lean();

    const total = await equipmentRequestModel.countDocuments(filter);

    res
      .status(200)
      .json({
        success: true,
        requests,
        total,
        currentPage: pageNumber,
        totalPage: Math.ceil(total / limitValue),
      });
  } catch (e) {
    res.status(500).json({ message: "internal server error" });
  }
};

export const requestStatc = async (req, res) => {
  try {
    const totalRequest = await equipmentRequestModel.countDocuments();

    const totalPending = await equipmentRequestModel.countDocuments({
      status: "pending",
    });

    const approvedRequest = await equipmentRequestModel.countDocuments({
      status: "approved",
    });

    const rejectedRequest = await equipmentRequestModel.countDocuments({
      status: "rejected",
    });

    res
      .status(200)
      .json({
        success: true,
        totalPending,
        totalRequest,
        approvedRequest,
        rejectedRequest,
      });
  } catch (e) {
    res.status(500).json({ message: "Internal server error" });
  }
};

export const approveRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { pickupDate, pickupTime } = req.body;

    if (!pickupDate || !pickupTime) {
      return res
        .status(400)
        .json({ success: false, message: "PickupTime and Date is requeired" });
    }

    const request = await equipmentRequestModel.findById(id).populate("userId", "name email").populate("equipmentId", "name");

    if (!request) {
      return res
        .status(404)
        .json({ success: false, message: "request is not found" });
    }

    if (request.status !== "pending") {
      return res
        .status(400)
        .json({
          success: false,
          message: "Only pending requests can be approved ",
        });
    }

    request.status = "approved";
    request.pickupDate = pickupDate;
    request.pickupTime = pickupTime;
    request.approvedDate = new Date();

    await request.save();

    const formattedPickupTime = new Date(
  `1970-01-01T${request.pickupTime}`
).toLocaleTimeString("en-IN", {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});
try {
    await sendEmail({
        to: request.userId.email,
        subject: "Equipment Request Approved",
        template: "equipments/requestApproved",
        data: {
            userName: request.userId.name,
            equipmentName: request.equipmentId.name,
            pickupDate: request.pickupDate.toLocaleDateString("en-IN"),
            pickupTime: formattedPickupTime,
            mapLink:process.env.OFFICE_MAP_LINK
        }
    });
} catch (error) {
    console.error(
        `Failed to send approval email for request ${request.requestId}:`,
        error
    );
}


    res
      .status(200)
      .json({ success: true, message: "Request approved successfully" });
  } catch (e) {
     console.error(e);
    res.status(500).json({ success: false, message: "internal server error" });
  }
};

export const rejecteRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const request = await equipmentRequestModel.findById(id) .populate("userId", "name email")
                      .populate("equipmentId", "name");

    if (!request) {
      return res
        .status(404)
        .json({ success: false, message: "reques is not found" });
    }

    if (request.status !== "pending") {
      return res
        .status(400)
        .json({
          success: false,
          message: "Only pending requests can be rejected ",
        });
    }

    request.status = "rejected";
    request.rejectionReason = reason;

    await request.save();
   try {
    await sendEmail({
        to: request.userId.email,
        subject: "Equipment Request Rejected",
        template: "equipments/requestRejected",
        data: {
            userName: request.userId.name,
            equipmentName: request.equipmentId.name,
            reason: request.rejectionReason
        }
    });
} catch (error) {
    console.error(
        `Failed to send rejection email for request ${request.requestId}:`,
        error
    );   
}
    res
      .status(200)
      .json({ success: true, message: "Request is Rejected successfully" });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
    console.log("error when in the refersh:",e)
  }
};

export const getApprovedRequest = async (req, res) => {
  try {
    const status = req.query.status;
    const search = req.query.search || "";
    const filter = {};

  if (!status || status === "all") {
  filter.status = {
    $in: ["approved", "taken"],
  };
} else {
  filter.status = status;
}

    if (search) {
      filter.$or = [
        { patientName: { $regex: search, $options: "i" } },
        { requestId: { $regex: search, $options: "i" } },
      ];
    }
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const approves = await equipmentRequestModel
      .find(filter)
      .populate("equipmentId", "name category")
      .populate("userId", "name email phoneNumber")
      .sort({ approvedDate: -1 })
      .skip(skip)
      .limit(limit);

    const total = await equipmentRequestModel.countDocuments(filter);
    const today = new Date();
today.setHours(0, 0, 0, 0);

const tomorrow = new Date(today);
tomorrow.setDate(today.getDate() + 1);

const pendingPickupsToday = await equipmentRequestModel.countDocuments({
  status: "approved",
  pickupDate: {
    $gte: today,
    $lt: tomorrow,
  },
});

    res
      .status(200)
      .json({
        success: true,
        approves,
        total,
        totalPage: Math.ceil(total / limit),
        currentPage: page,
        pendingPickupsToday,
      });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};


export const confirmTaken=async(req,res)=>{
    try{
        const {id}=req.params;
        const {providedBy,takenBy}=req.body;

        if(!providedBy  || !takenBy){
            return res.status(400).json({success:false,message:"Provided by and Taken by are required"});
        }

        const request=await equipmentRequestModel.findById(id) .populate("userId", "name email")
    .populate("equipmentId", "name");

        if(!request){
            return res.status(404).json({success:false,message:"Request not found"})
        }

          if (request.status === "taken") {
            return res.status(400).json({
                success: false,
                message: "Equipment already handed over"
            });
        }
        const equipment = await equipmentModel.findById(request.equipmentId);
         if (!equipment) {
            return res.status(404).json({
                success: false,
                message: "Equipment not found"
            });
        }
          if (equipment.availableStock <= 0) {
            return res.status(400).json({
                success: false,
                message: "Equipment is out of stock"
            });
        }

        equipment.availableStock -= 1;

        request.status="taken";
        request.providedBy=providedBy;
        request.takenBy=takenBy;
        request.takenDate=new Date();

         await equipment.save();
       await request.save();
       try {
    await sendEmail({
        to: request.userId.email,
        subject: "Equipment Successfully Collected",
        template: "equipments/equipmentTaken",
        data: {
            userName: request.userId.name,
            equipmentName: request.equipmentId.name,
            takenDate: request.takenDate.toLocaleDateString("en-IN"),
            expectedReturnDate: new Date(request.expectedReturnDate).toLocaleDateString("en-IN")
        }
    });
} catch (error) {
    console.error(
        `Failed to send equipment taken email for request ${request.requestId}:`,
        error
    );
}

        res.status(200).json({success:true,message:"Equipment handed over successful"})
    }catch(e){
        res.status(500).json({success:false,message:e.message})
    }
}


