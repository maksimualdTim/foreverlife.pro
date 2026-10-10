import type { AnchorHTMLAttributes } from 'react';
import { Link, type InertiaLinkProps } from '@inertiajs/react';

export type NavLinkNavigation = 'inertia' | 'document';

type NavLinkProps =
  | (InertiaLinkProps & { navigation?: 'inertia' })
  | (AnchorHTMLAttributes<HTMLAnchorElement> & {
      href: string;
      navigation: 'document';
    });

export function NavLink(props: NavLinkProps) {
  if (props.navigation === 'document') {
    const { navigation, ...anchorProps } = props;

    return <a {...anchorProps} />;
  }

  const { navigation, ...linkProps } = props;

  return <Link {...linkProps} />;
}
