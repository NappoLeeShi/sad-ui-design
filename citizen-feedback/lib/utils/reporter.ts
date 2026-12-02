import type { UserAccount } from "@/lib/types/domain";
import type { ReportReporter } from "@/lib/types/report";

/** Builds the read-only reporter block from the signed-in citizen profile. */
export function reporterFromUser(user: UserAccount): ReportReporter {
  return {
    fullName: user.fullName,
    citizenId: user.citizenProfile?.citizenId ?? "Chưa cập nhật",
    permanentAddress:
      user.citizenProfile?.permanentAddress ?? "Chưa cập nhật",
    phone: user.phone,
  };
}
