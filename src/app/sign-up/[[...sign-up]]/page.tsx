import { SignUp } from "@clerk/nextjs";

export default function Page() {
  return (
    <div className="flex h-screen w-full items-center justify-center bg-[#FFFEF0]">
      <div className="border-4 border-black p-8 shadow-[8px_8px_0_0_#000]">
        <SignUp />
      </div>
    </div>
  );
}
