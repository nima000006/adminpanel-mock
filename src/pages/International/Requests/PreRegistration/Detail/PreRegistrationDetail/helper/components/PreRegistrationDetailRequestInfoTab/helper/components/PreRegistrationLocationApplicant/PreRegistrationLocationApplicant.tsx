import { Row } from "antd";

import CustomDivider from "@components/Renderers/CustomDivider/CustomDivider";
import { isMockMode } from "@infra/mock/mockMode";
import { getPreRegistrationSample } from "@infra/mock/preRegistrationFixtures";
import useQueryParams from "@infra/hooks/useQueryParams";
import SingleVerticalWithCol from "@components/Renderers/SingleVerticalWithCol/SingleVerticalWithCol";

const PreRegistrationLocationApplicant = () => {
  const { params } = useQueryParams();
  const data = isMockMode() ? getPreRegistrationSample(Number(params?.id)) : undefined;
  return (
    <div>
      <CustomDivider text="موقعیت مکانی فعلی متقاضی" />
      <Row gutter={[16, 16]}>
        <SingleVerticalWithCol label="کشور محل اقامت" value={data?.resident} />
        <SingleVerticalWithCol label="شهر محل اقامت" value={data?.city} />
        <SingleVerticalWithCol label="کد پستی" value={data?.postalCode} />
      </Row>
      <Row gutter={[16, 16]}>
        <SingleVerticalWithCol span={24} label="آدرس محل اقامت" value={data?.address} />
      </Row>
    </div>
  );
};
export default PreRegistrationLocationApplicant;
