import { nanoid } from "nanoid";
import { BaseService, NotFoundError, ValidationError } from "./base-service.js";
import type { OfferLetter, OfferCompensation } from "../types.js";

// ── Data shape stored in adobesign.json ─────────────────────────────

interface AdobeSignData {
  offers: OfferLetter[];
}

// ── Service ─────────────────────────────────────────────────────────

export class AdobeSignService extends BaseService {
  protected readonly dataFile = "adobesign.json";

  private get db(): AdobeSignData {
    return this.getData() as unknown as AdobeSignData;
  }

  // ── as_generate_offer ─────────────────────────────────────────────

  async generateOffer(
    candidateId: string,
    jobId: string,
    compensation: OfferCompensation,
  ): Promise<OfferLetter> {
    const start = Date.now();
    await this.delay();

    const id = `as-${nanoid(6)}`;
    const now = new Date();
    const expires = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000); // 14 days

    const offer: OfferLetter = {
      id,
      candidateId,
      jobId,
      status: "draft",
      compensation,
      startDate: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days out
      expiresAt: expires.toISOString(),
      documentUrl: `https://adobesign.internal/offers/${id}`,
    };

    this.createRecord(this.db.offers, offer);

    this.log("generateOffer", "as_generate_offer", { candidateId, jobId, compensation }, offer, "success", undefined, Date.now() - start);
    return offer;
  }

  // ── as_send_for_signature ─────────────────────────────────────────

  async sendForSignature(offerId: string): Promise<OfferLetter> {
    const start = Date.now();
    await this.delay();

    const offer = this.findById(this.db.offers, offerId);
    if (!offer) {
      throw new NotFoundError("offer", offerId);
    }

    if (offer.status !== "draft") {
      throw new ValidationError(
        `Cannot send offer "${offerId}" for signature — status is "${offer.status}" (must be "draft")`,
      );
    }

    const updated = this.updateRecord(this.db.offers, offerId, {
      status: "sent" as const,
      sentAt: new Date().toISOString(),
    });

    this.log("sendForSignature", "as_send_for_signature", { offerId }, updated, "success", undefined, Date.now() - start);
    return updated;
  }

  // ── as_get_status ─────────────────────────────────────────────────

  async getStatus(offerId: string): Promise<OfferLetter> {
    const start = Date.now();
    await this.delay();

    const offer = this.findById(this.db.offers, offerId);
    if (!offer) {
      throw new NotFoundError("offer", offerId);
    }

    this.log("getStatus", "as_get_status", { offerId }, offer, "success", undefined, Date.now() - start);
    return offer;
  }
}
