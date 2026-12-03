import { Alert } from "antd";

import { isMockMode } from "@infra/mock/mockMode";
import AllWithdrawalList from "@pages/Wallet/Requests/Withdrawal/AllWithdrawal/AllWithdrawalList/AllWithdrawalList";

const MyWithdrawalList = () =>
  isMockMode() ? (
    <AllWithdrawalList />
  ) : (
    <Alert type="info" message="این بخش هنوز آماده نیست." />
  );

export default MyWithdrawalList;
