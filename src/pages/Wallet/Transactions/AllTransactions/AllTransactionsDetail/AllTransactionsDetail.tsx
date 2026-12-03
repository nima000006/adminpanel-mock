import { Alert } from "antd";
import { Link, useNavigate, useSearchParams } from "react-router";

import useTitle from "@infra/helpers/GeneralHelpers/useTitle/useTitle";
import { isMockMode } from "@infra/mock/mockMode";
import { WALLET_ALL_TRANSACTIONS_PAGE_ROUTE } from "@infra/router/routes/wallet";
import MoreDetailDrawerContent from "../AllTransactionsList/helper/components/AllTransactionListUsersTab/helper/drawer/MoreDetailDrawerContent/MoreDetailDrawerContent";

const AllTransactionsDetail = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const id = params.get("uuid") ?? params.get("id") ?? (isMockMode() ? "mock-1" : null);
  const back = WALLET_ALL_TRANSACTIONS_PAGE_ROUTE;
  useTitle({ text: "جزئیات تراکنش کیف پول" });
  if (!id)
    return (
      <Alert
        type="info"
        message={<Link to={back}>یک تراکنش را از فهرست انتخاب کنید.</Link>}
      />
    );

  return (
    <MoreDetailDrawerContent
      transactionUuid={id}
      closeDrawerHandler={() => navigate(back)}
    />
  );
};

export default AllTransactionsDetail;
