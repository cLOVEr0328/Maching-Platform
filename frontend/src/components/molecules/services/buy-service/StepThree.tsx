import { ReactNode } from "react";
import Card from "../../../atoms/Card";

type Props = { children: ReactNode };

const StepThree = ({ children }: Props) => {
  return (
    <Card className="p-6 space-y-4  shadow-xl border-gray-200">{children}</Card>
  );
};

export default StepThree;
