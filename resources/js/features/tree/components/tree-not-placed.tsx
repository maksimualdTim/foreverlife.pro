import { Network, UserRoundCheck } from 'lucide-react';

export function TreeNotPlaced() {
  return (
    <section
      className="
        flex min-h-[620px]
        items-center justify-center
        px-4 py-10
      "
    >
      <div
        className="
          w-full max-w-xl
          rounded-2xl
          border border-default-200
          bg-background
          px-6 py-10
          text-center
          shadow-sm
          sm:px-10
        "
      >
        <div className="relative mx-auto flex size-20 items-center justify-center">
          <div
            className="
              absolute inset-0
              rounded-full
              bg-brand-action-soft
            "
          />

          <div
            className="
              relative
              flex size-14
              items-center justify-center
              rounded-full
              bg-background
              text-brand-action
              shadow-sm
            "
          >
            <Network size={27} strokeWidth={1.7} />
          </div>
        </div>

        <h1
          className="
            mt-6
            text-xl
            font-semibold
            text-foreground
            sm:text-2xl
          "
        >
          Вы ещё не распределены в дерево
        </h1>

        <p
          className="
            mx-auto
            mt-3
            max-w-md
            text-sm
            leading-6
            text-default-500
          "
        >
          Для доступа к бинарному дереву вас необходимо разместить в одной из
          веток структуры.
        </p>

        <div
          className="
            mx-auto
            mt-7
            flex
            max-w-md
            items-start
            gap-3
            rounded-xl
            border border-brand-gold/20
            bg-brand-gold-soft
            px-4 py-3
            text-left
          "
        >
          <div
            className="
              mt-0.5
              flex size-8
              shrink-0
              items-center justify-center
              rounded-lg
              bg-brand-gold/15
              text-brand-purple
            "
          >
            <UserRoundCheck size={17} strokeWidth={1.8} />
          </div>

          <div>
            <p
              className="
                text-sm
                font-medium
                text-default-800
              "
            >
              Что нужно сделать?
            </p>

            <p
              className="
                mt-1
                text-xs
                leading-5
                text-default-500
              "
            >
              Обратитесь к своему спонсору или администратору, чтобы вас
              распределили в бинарное дерево.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
