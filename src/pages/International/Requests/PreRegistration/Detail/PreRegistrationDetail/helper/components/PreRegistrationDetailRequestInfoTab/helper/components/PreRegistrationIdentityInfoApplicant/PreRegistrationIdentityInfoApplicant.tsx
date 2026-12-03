import { Row } from "antd";

import CustomDivider from "@components/Renderers/CustomDivider/CustomDivider";
import { isMockMode } from "@infra/mock/mockMode";
import { getPreRegistrationSample } from "@infra/mock/preRegistrationFixtures";
import useQueryParams from "@infra/hooks/useQueryParams";
import SingleVerticalWithCol from "@components/Renderers/SingleVerticalWithCol/SingleVerticalWithCol";

const PreRegistrationIdentityInfoApplicant = () => {
  const { params } = useQueryParams();
  const data = isMockMode() ? getPreRegistrationSample(Number(params?.id)) : undefined;
  return (
    <div>
      <CustomDivider text="اطلاعات هویتی متقاضی" />
      <Row gutter={[16, 16]}>
        <SingleVerticalWithCol label="نام" value={data?.firstName} />
        <SingleVerticalWithCol label="نام خانوادگی" value={data?.lastName} />
        <SingleVerticalWithCol label="جنسیت" value={data?.gender} />
        <SingleVerticalWithCol label="لقب" value={data?.middleName} />
        <SingleVerticalWithCol label="تاریخ تولد" value={data?.birthDate} isDate />
        <SingleVerticalWithCol label="ملیت" value={data?.nationality} />
        <SingleVerticalWithCol label="تابعیت" value={data?.citizenship} />
        <SingleVerticalWithCol label="اقامت" value={data?.resident} />
        <SingleVerticalWithCol label="شماره پاسپورت" value={data?.passportNo} />
        <SingleVerticalWithCol label="شناسه هویتی" value={data?.identificationNumber} />
      </Row>
    </div>
  );
};
export default PreRegistrationIdentityInfoApplicant;
