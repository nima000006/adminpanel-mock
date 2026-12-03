import { Row } from "antd";

import CustomDivider from "@components/Renderers/CustomDivider/CustomDivider";
import SingleVerticalWithCol from "@components/Renderers/SingleVerticalWithCol/SingleVerticalWithCol";
import { isMockMode } from "@infra/mock/mockMode";
import { getPreRegistrationSample } from "@infra/mock/preRegistrationFixtures";
import useQueryParams from "@infra/hooks/useQueryParams";
import { pageMode } from "@pages/International/Requests/Demands/Detail/utils/demandDetail";

import { preRegistrationPageMode } from "../../../../../utils/preRegistrationUtils";

const PreRegistrationRequestInfo = () => {
  const { params } = useQueryParams();
  const record = isMockMode() ? getPreRegistrationSample(Number(params?.id)) : undefined;
  return (
    <div>
      <CustomDivider text="مشخصات درخواست" />
      <Row gutter={[16, 16]}>
        <SingleVerticalWithCol
          label="شماره درخواست"
          value={record?.requestNumber ?? params?.id}
        />
        <SingleVerticalWithCol
          label="مرحله درخواست"
          value={preRegistrationPageMode[params?.status]?.text}
        />
        <SingleVerticalWithCol
          label="وضعیت درخواست"
          value={pageMode[params?.status]?.text}
        />
        <SingleVerticalWithCol
          label="تاریخ ارسال درخواست"
          value={record?.requestDate}
          isDate
        />
      </Row>
    </div>
  );
};
export default PreRegistrationRequestInfo;
