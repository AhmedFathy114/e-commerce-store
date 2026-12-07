import type { ComponentProps } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

function ModalRoot(props: ComponentProps<typeof Dialog>) {
  return <Dialog {...props} />;
}

function ModalContent({
  className,
  ...props
}: ComponentProps<typeof DialogContent>) {
  return (
    <DialogContent
      className={cn("bg-white p-6 sm:max-w-lg", className)}
      {...props}
    />
  );
}

function ModalFooter({
  className,
  ...props
}: ComponentProps<typeof DialogFooter>) {
  return (
    <DialogFooter
      className={cn("-mx-6 -mb-6 mt-2 bg-slate-50/80 px-6 py-4", className)}
      {...props}
    />
  );
}

const Modal = Object.assign(ModalRoot, {
  Trigger: DialogTrigger,
  Content: ModalContent,
  Header: DialogHeader,
  Title: DialogTitle,
  Description: DialogDescription,
  Footer: ModalFooter,
  Close: DialogClose,
});

export default Modal;
