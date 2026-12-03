import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MembershipBadge } from "./MembershipBadge";
import type { MembershipStatus } from "./MembershipBadge";

describe("MembershipBadge", () => {
  // ── Label rendering ──────────────────────────────────────────────────────

  it('renders "Active" label for active status', () => {
    render(<MembershipBadge status="active" />);
    expect(screen.getByText("Active")).toBeInTheDocument();
  });

  // Labels are the user-facing strings from DESIGN.md §Status Colors, not the enum values.
  // 'lapsed' reads Pending, 'suspended' reads Flagged, 'resigned' reads Inactive.
  it('renders "Pending" label for lapsed status', () => {
    render(<MembershipBadge status="lapsed" />);
    expect(screen.getByText("Pending")).toBeInTheDocument();
  });

  it('renders "Inactive" label for resigned status', () => {
    render(<MembershipBadge status="resigned" />);
    expect(screen.getByText("Inactive")).toBeInTheDocument();
  });

  it('renders "Flagged" label for suspended status', () => {
    render(<MembershipBadge status="suspended" />);
    expect(screen.getByText("Flagged")).toBeInTheDocument();
  });

  it('maps each status to a distinct documented label', () => {
    // guards against a status silently falling back to another status's label,
    // which is how the original mismatch went unnoticed
    const expected: Record<MembershipStatus, string> = {
      active: "Active",
      lapsed: "Pending",
      suspended: "Flagged",
      resigned: "Inactive",
    };
    const seen = new Set<string>();
    for (const [status, label] of Object.entries(expected)) {
      const { unmount } = render(<MembershipBadge status={status as MembershipStatus} />);
      expect(screen.getByText(label)).toBeInTheDocument();
      seen.add(label);
      unmount();
    }
    expect(seen.size).toBe(4);
  });

  // ── Element structure ────────────────────────────────────────────────────

  it("renders as a <span> element with the badge class", () => {
    const { container } = render(<MembershipBadge status="active" />);
    const span = container.querySelector("span.badge");
    expect(span).toBeInTheDocument();
  });

  // ── Inline styles (colour tokens) ────────────────────────────────────────

  it("applies a background style for active status", () => {
    const { container } = render(<MembershipBadge status="active" />);
    const span = container.querySelector("span.badge") as HTMLElement;
    // Background should be a non-empty string (okclh green tint)
    expect(span.style.background).toBeTruthy();
  });

  it("applies a background style for suspended status", () => {
    const { container } = render(<MembershipBadge status="suspended" />);
    const span = container.querySelector("span.badge") as HTMLElement;
    expect(span.style.background).toBeTruthy();
  });

  it("applies a border style for each status", () => {
    const statuses: MembershipStatus[] = ["active", "lapsed", "resigned", "suspended"];
    for (const status of statuses) {
      const { container } = render(<MembershipBadge status={status} />);
      const span = container.querySelector("span.badge") as HTMLElement;
      expect(span.style.border).toBeTruthy();
    }
  });

  it("applies a color style for each status", () => {
    const statuses: MembershipStatus[] = ["active", "lapsed", "resigned", "suspended"];
    for (const status of statuses) {
      const { container } = render(<MembershipBadge status={status} />);
      const span = container.querySelector("span.badge") as HTMLElement;
      expect(span.style.color).toBeTruthy();
    }
  });

  // ── Different statuses use distinct visual styles ─────────────────────────

  it("active and suspended statuses have different background colours", () => {
    const { container: activeContainer } = render(<MembershipBadge status="active" />);
    const { container: suspendedContainer } = render(<MembershipBadge status="suspended" />);

    const activeSpan = activeContainer.querySelector("span.badge") as HTMLElement;
    const suspendedSpan = suspendedContainer.querySelector("span.badge") as HTMLElement;

    expect(activeSpan.style.background).not.toEqual(suspendedSpan.style.background);
  });

  it("active and lapsed statuses have different background colours", () => {
    const { container: activeContainer } = render(<MembershipBadge status="active" />);
    const { container: lapsedContainer } = render(<MembershipBadge status="lapsed" />);

    const activeSpan = activeContainer.querySelector("span.badge") as HTMLElement;
    const lapsedSpan = lapsedContainer.querySelector("span.badge") as HTMLElement;

    expect(activeSpan.style.background).not.toEqual(lapsedSpan.style.background);
  });

  // ── Icon rendering ────────────────────────────────────────────────────────

  it("renders a status dot inside the badge", () => {
    // the dot is a styled span, not an SVG, per the brand iconography spec
    const { container } = render(<MembershipBadge status="active" />);
    const dot = container.querySelector(".badge > span");
    expect(dot).toBeInTheDocument();
    expect(dot).toHaveStyle({ width: "4px", height: "4px", borderRadius: "50%" });
  });

  it("renders exactly one status dot per badge", () => {
    const { container } = render(<MembershipBadge status="lapsed" />);
    expect(container.querySelectorAll(".badge > span").length).toBe(1);
  });

  // ── Boundary / regression ─────────────────────────────────────────────────

  it("all four statuses render without throwing", () => {
    const statuses: MembershipStatus[] = ["active", "lapsed", "resigned", "suspended"];
    for (const status of statuses) {
      expect(() => render(<MembershipBadge status={status} />)).not.toThrow();
    }
  });
});