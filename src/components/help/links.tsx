import Button, { type ButtonProps } from "@mui/material/Button";
import CardActionArea, { type CardActionAreaProps } from "@mui/material/CardActionArea";
import MuiLink, { type LinkProps as MuiLinkProps } from "@mui/material/Link";
import ListItemButton, { type ListItemButtonProps } from "@mui/material/ListItemButton";
import { createLink } from "@tanstack/react-router";
import { forwardRef, type Ref } from "react";

// MUI components that navigate with the app's router.
export const RouterLink = createLink(
  forwardRef<HTMLAnchorElement, Omit<MuiLinkProps, "href">>((props, ref) => (
    <MuiLink ref={ref} {...props} />
  )),
);

export const RouterButton = createLink(
  forwardRef<HTMLAnchorElement, Omit<ButtonProps<"a">, "href">>((props, ref) => (
    <Button
      {...(props as ButtonProps)}
      {...{ component: "a" }}
      ref={ref as Ref<HTMLButtonElement>}
    />
  )),
);

export const RouterListItemButton = createLink(
  forwardRef<HTMLAnchorElement, Omit<ListItemButtonProps<"a">, "href">>((props, ref) => (
    <ListItemButton
      {...(props as ListItemButtonProps)}
      {...{ component: "a" }}
      ref={ref as Ref<HTMLDivElement>}
    />
  )),
);

export const RouterCardActionArea = createLink(
  forwardRef<HTMLAnchorElement, Omit<CardActionAreaProps<"a">, "href">>((props, ref) => (
    <CardActionArea
      {...(props as CardActionAreaProps)}
      {...{ component: "a" }}
      ref={ref as Ref<HTMLButtonElement>}
    />
  )),
);
