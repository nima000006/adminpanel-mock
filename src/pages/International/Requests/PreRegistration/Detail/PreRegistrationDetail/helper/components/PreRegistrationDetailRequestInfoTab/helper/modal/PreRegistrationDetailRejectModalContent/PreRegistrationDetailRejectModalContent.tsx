import { Form } from "antd";

import { isMockMode } from "@infra/mock/mockMode";
import { preRegistrationReasons } from "@infra/mock/preRegistrationFixtures";
import CustomSelect from "@components/CustomInputs/CustomSelect/CustomSelect";
import { CUSTOM_REQUIRED_RULE } from "@infra/validation/validationSchema";

import { PreRegistrationDetailRejectModalContentProps } from "./@types/@PreRegistrationDetailRejectModalContentType";

const PreRegistrationDetailRejectModalContent = ({
  form,
}: PreRegistrationDetailRejectModalContentProps) => {
  return (
    <Form form={form}>
      <CustomSelect
        name="reason"
        placeholder="انتخاب کنید"
        options={isMockMode() ? preRegistrationReasons : []}
        form={form}
        label="دلایل رد درخواست"
        // loading={}
        mode="multiple"
        rules={[CUSTOM_REQUIRED_RULE("لطفاً حداقل یک دلیل رد شدن را انتخاب نمایید.")]}
        maxTagCount="responsive"
      />
    </Form>
  );
};

export default PreRegistrationDetailRejectModalContent;
