import Header from "@/components/Header";
import Footer from "@/components/Footer";

const TermsOfService = () => {
  return (
    <div className="min-h-screen">
      <Header />

      <main className="pt-16">
        <div className="mx-auto max-w-3xl px-6 py-16">
          <h1 className="mb-2 text-foreground">Terms of Service</h1>
          <p className="text-sm text-muted-foreground mb-10">
            Last updated: 10 December 2026
          </p>

          <div className="space-y-8">
            <section>
              <h2 className="text-xl mb-3 text-foreground">1. Who we are</h2>
              <p className="text-muted-foreground leading-relaxed">
                These terms apply to the websites, apps and services of Chase
                Continental ("Chase", "we", "us"), including the Chase Agents
                platform at app.chaseagents.com. By using our services you agree
                to these terms. If you use them for an organisation, you accept
                them on its behalf.
              </p>
            </section>

            <section>
              <h2 className="text-xl mb-3 text-foreground">2. Our services</h2>
              <p className="text-muted-foreground leading-relaxed">
                Chase provides software that helps businesses manage leads,
                customers, documents and messages, including messages sent
                through the WhatsApp Business Platform, email and other channels
                you connect. We may change or improve the services over time.
              </p>
            </section>

            <section>
              <h2 className="text-xl mb-3 text-foreground">3. Your account</h2>
              <p className="text-muted-foreground leading-relaxed">
                You must give accurate information, keep your login details safe
                and tell us at once about any unauthorised use. You are
                responsible for what happens under your account.
              </p>
            </section>

            <section>
              <h2 className="text-xl mb-3 text-foreground">4. Acceptable use</h2>
              <p className="text-muted-foreground leading-relaxed">
                You must not use the services to break any law; send spam or
                messages people have not agreed to receive; send unlawful,
                harmful, misleading or offensive content; infringe anyone's
                rights; or try to break, overload or get around the security of
                the services. When you message through WhatsApp you must also
                follow the WhatsApp Business Terms of Service, the WhatsApp
                Business Messaging Policy and Meta's Commerce Policy. We may
                suspend accounts that break these rules.
              </p>
            </section>

            <section>
              <h2 className="text-xl mb-3 text-foreground">5. Your data</h2>
              <p className="text-muted-foreground leading-relaxed">
                You own the data you put into the services. You allow us to
                store and process it only to provide the services to you, as
                described in our Privacy Policy at{" "}
                <a
                  href="https://chasecontinental.com/privacy"
                  className="break-words text-teal hover:underline"
                >
                  https://chasecontinental.com/privacy
                </a>
                . You are responsible for having the right to collect and use
                your customers' data, including consent to contact them, and for
                complying with the Protection of Personal Information Act
                (POPIA) and other data laws.
              </p>
            </section>

            <section>
              <h2 className="text-xl mb-3 text-foreground">
                6. Third-party services
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                The services connect to third-party services such as Meta
                (WhatsApp, Facebook), Microsoft and Google. Your use of those
                services is governed by their own terms. Message fees charged by
                Meta or other providers are your responsibility unless we agree
                otherwise in writing.
              </p>
            </section>

            <section>
              <h2 className="text-xl mb-3 text-foreground">7. Fees</h2>
              <p className="text-muted-foreground leading-relaxed">
                Paid services are charged as agreed with you in writing. Fees
                are payable on time and are not refundable unless the law
                requires it.
              </p>
            </section>

            <section>
              <h2 className="text-xl mb-3 text-foreground">8. Availability</h2>
              <p className="text-muted-foreground leading-relaxed">
                We work to keep the services available and secure, but we do not
                promise they will always be uninterrupted or error-free.
              </p>
            </section>

            <section>
              <h2 className="text-xl mb-3 text-foreground">9. Liability</h2>
              <p className="text-muted-foreground leading-relaxed">
                To the extent the law allows, Chase is not liable for indirect
                or consequential loss, lost profits or lost data. Our total
                liability for any claim is limited to the fees you paid us in
                the 12 months before the claim.
              </p>
            </section>

            <section>
              <h2 className="text-xl mb-3 text-foreground">
                10. Ending the service
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                You may stop using the services at any time. We may suspend or
                end your access if you break these terms. On request we will
                return or delete your data, as set out in our Privacy Policy.
              </p>
            </section>

            <section>
              <h2 className="text-xl mb-3 text-foreground">
                11. Changes to these terms
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                We may update these terms. We will post the new version on this
                page with a new date. Continuing to use the services means you
                accept the updated terms.
              </p>
            </section>

            <section>
              <h2 className="text-xl mb-3 text-foreground">12. Law</h2>
              <p className="text-muted-foreground leading-relaxed">
                These terms are governed by the laws of the Republic of South
                Africa.
              </p>
            </section>

            <section>
              <h2 className="text-xl mb-3 text-foreground">13. Contact</h2>
              <p className="text-muted-foreground leading-relaxed">
                Questions about these terms:{" "}
                <a
                  href="mailto:charles@chaseagents.com"
                  className="text-teal hover:underline"
                >
                  charles@chaseagents.com
                </a>
              </p>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default TermsOfService;
