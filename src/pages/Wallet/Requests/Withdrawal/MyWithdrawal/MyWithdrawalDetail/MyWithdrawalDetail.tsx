import { Alert } from "antd";

import { isMockMode } from "@infra/mock/mockMode";
import AllWithdrawalDetail from "@pages/Wallet/Requests/Withdrawal/AllWithdrawal/AllWithdrawalDetail/AllWithdrawalDetail";

const MyWithdrawalDetail = () =>
  isMockMode() ? (
    <AllWithdrawalDetail />
  ) : (
    <Alert type="info" message="این بخش هنوز آماده نیست." />
  );

export default MyWithdrawalDetail;
