import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { BOOKING_PAGE, BOOK_LABEL } from "@/lib/bookings";

const BookPage = () => (
  <div className="relative min-h-screen overflow-x-hidden bg-background">
    <Header />

    <main className="mx-auto max-w-6xl px-6 pb-16 pt-28 md:pb-24 md:pt-32">
      <h1 className="text-4xl font-extrabold tracking-[-0.03em] text-[#101416] md:text-5xl">{BOOK_LABEL}</h1>
      <p className="mt-4 font-heading text-xl font-semibold text-teal-ink md:text-2xl">
        Building software that changes the way people work.
      </p>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
        On a first call we look at how one part of your work runs today, where it slows your team down, and which
        systems it touches. We talk through what software could take over and what should stay with a person. You leave
        knowing whether we are the right fit, and what the next step would be.
      </p>

      <iframe
        src={BOOKING_PAGE}
        title="Chase Continental's booking calendar"
        className="mt-10 block h-[820px] w-full rounded-2xl border border-border bg-white md:h-[900px]"
      />
      <p className="mt-4 text-sm text-muted-foreground">
        Calendar not showing?{" "}
        <a
          href={BOOKING_PAGE}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-teal-ink underline underline-offset-4"
        >
          Open the booking page
        </a>
        .
      </p>
    </main>

    <Footer />
  </div>
);

export default BookPage;
