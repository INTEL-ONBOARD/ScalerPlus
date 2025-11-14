import LocalMember from "../model/LocalMember.js";
import MemberService from "../service/MemberService.js";

export default class LocalMemberService {
  static async syncMembers() {
    try {
      const cloudMembers = await MemberService.getAllMembers();

      for (const member of cloudMembers) {
        await LocalMember.findOneAndUpdate(
          { id: member.id },
          {
            id: member.id,
            memberNumber: member.memberNumber,
            preMemberNumber: member.preMemberNumber,
            memberType: member.memberType,
            memberFullName: member.memberFullName,
            nameWithInitials: member.nameWithInitials,
            nameWithInitialsInEnglish: member.nameWithInitialsInEnglish,
            gender: member.gender,
            dateOfBirth: member.dateOfBirth,
            dateOfJoining: member.dateOfJoining,
            status: member.status,
            lineName: member.lineName,
            maritalStatus: member.maritalStatus,
            salutation: member.salutation,
            nicNumber: member.nicNumber,
            memberAddress: member.memberAddress,
            memberAddressInEnglish: member.memberAddressInEnglish,
            jobTitle: member.jobTitle,
            profileImage: member.profileImage,
            signatureImage: member.signatureImage,
            isDeleted: member.isDeleted,
            bankAccNo: member.bankAccNo,
            iban: member.iban,
            bankName: member.bankName,
            bankCode: member.bankCode,
            branchCode: member.branchCode,
            bankBranchName: member.bankBranchName,
            assignmentNo: member.assignmentNo,
            landArea: member.landArea,
            amountOfLand: member.amountOfLand,
            namesOfLands: member.namesOfLands,
            gramsevaWasma: member.gramsevaWasma,
            deedLicenseNo: member.deedLicenseNo,
            shares: member.shares,
            monthlySupplyKg: member.monthlySupplyKg,
            barcodeValue: member.barcodeValue,
            membershipTakenFrom: member.membershipTakenFrom,
            heirName: member.heirName,
            heirRelation: member.heirRelation,
            heirAddress: member.heirAddress,
            mobileNumber: member.mobileNumber,
            lanlineNumber: member.lanlineNumber,
            emergencyContactPerson: member.emergencyContactPerson,
            emergencyContactNumber: member.emergencyContactNumber,
            emergencyRelation: member.emergencyRelation,
            isVerified: member.isVerified,
            latitude: member.latitude,
            longitude: member.longitude,
            createdAt: member.createdAt,
            updatedAt: member.updatedAt,
          },
          { upsert: true, new: true }
        );
      }

      console.log("Local members collection synced with cloud data.");
    } catch (error) {
      console.error("Failed to sync members locally:", error.message);
    }
  }

  static async getAllMembers() {
    return LocalMember.find().lean();
  }

  static async getMemberById(id) {
    return LocalMember.findOne({ id: id }).lean();
  }
}