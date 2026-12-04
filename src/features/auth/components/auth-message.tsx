import { useEffect, useRef, type ReactNode } from 'react';

type AuthMessageProps = {
  icon: ReactNode;
  title: string;
  children: ReactNode;
  // Boutons du bas : collés en bas de l'écran sur mobile, à la suite du texte
  // sur grand écran.
  actions: ReactNode;
};

// Écran de message du mot de passe oublié (KAN-85) : lien envoyé, lien qui ne
// sert plus. Même mise en page que l'écran d'attente de validation : pastille
// avec une icône, titre, texte, puis les actions. Le titre prend le focus à
// l'affichage : l'écran remplace un formulaire, un lecteur d'écran l'annonce.
export function AuthMessage({ icon, title, children, actions }: AuthMessageProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  return (
    <div className="flex flex-1 flex-col items-center text-center lg:items-start lg:text-left">
      <span
        aria-hidden
        className="mt-10 flex size-24 items-center justify-center rounded-full bg-secondary text-primary lg:mt-0"
      >
        {icon}
      </span>
      <h1 ref={titleRef} tabIndex={-1} className="mt-8 text-4xl outline-none">
        {title}
      </h1>
      <div className="mt-4 space-y-4 text-lg text-muted-foreground">
        {children}
      </div>
      <div className="mt-auto flex w-full flex-col gap-3 pt-10 lg:mt-8 lg:flex-row lg:items-center lg:pt-0">
        {actions}
      </div>
    </div>
  );
}
