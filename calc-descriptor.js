'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "sa-riyadh-pass",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "E",
    "F"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "SA",
    "jurisdiction": "SA-01",
    "taxYear": 2026,
    "effectiveFrom": "2024-12-01",
    "effectiveTo": "2027-01-01",
    "reviewDue": "2027-01-01",
    "authority": "Royal Commission for Riyadh City (RCRC) · Riyadh Public Transport (RPT / Darb)",
    "officialUrl": "https://rpt.sa/",
    "checkedAt": "2026-12-30",
    "timeZone": "Asia/Riyadh",
    "sources": [
      "Riyadh Public Transport (RPT / Darb, https://rpt.sa/) & Royal Commission for Riyadh City (RCRC, https://www.rcrc.gov.sa/en/faqs/, https://www.rcrc.gov.sa/faqs/, https://www.rcrc.gov.sa/en/rcrc-announces-sequential-operation-schedule-of-riyadh-metro-lines/) official integrated Riyadh Metro & Riyadh Bus tariff effective 2024-12-01: Standard Class 2-Hour Ticket SAR 4.00, 3-Day Pass SAR 20.00, 7-Day Pass SAR 40.00, 30-Day Pass SAR 140.00; First Class (Metro First Class cabin + Bus) 2-Hour SAR 10.00, 3-Day SAR 50.00, 7-Day SAR 100.00, 30-Day SAR 350.00.",
      "RCRC official 50% Concession discount on all fares via registered Darb Card for eligible groups: general education students (ages 6-18), university students, seniors 60+, persons with disabilities (+1 companion), cancer patients (+1 companion), and first-degree relatives of martyrs (Standard 50%: SAR 2.00 / 10.00 / 20.00 / 70.00; First Class 50%: SAR 5.00 / 25.00 / 50.00 / 175.00). Children aged 6 and under ride free when accompanied by a fare-paying adult.",
      "2-Hour Unlimited Transfer Rule: each 2-Hour Ticket covers unlimited Metro and Bus transfers within 2 hours of first validation. Digital QR tickets (Darb App) and contactless bank cards / Apple Pay / mada incur SAR 0 card fee; an optional physical Darb smartcard carries a one-time SAR 10 issuance fee (excluded from fare comparison)."
    ],
    "exclusions": [
      "Compares Riyadh Metro & Riyadh Bus integrated 2-Hour Tickets vs 3-Day, 7-Day & 30-Day Passes in Standard, First Class (2.5x), Standard 50% Concession, and First Class 50% Concession tiers. Excludes the optional one-time SAR 10 physical Darb card issuance fee, free rides for children aged 6 and under, Park & Ride parking fees, and intercity rail (SAR) or ride-hailing fares."
    ],
    "assumptions": [
      "All amounts are computed in exact integer halalas (1 SAR = 100 halalas, BigInt, HALF_UP / CEIL) with zero floating-point drift. Weekly travel days are strictly bounded by weekdayDays (0..5, Sun-Thu) + weekendDays (0..2, Fri-Sat) <= 7. Scheduled tickets use single-step rounding over the stay/commute window: round_half_up((weekdayDays + weekendDays) * tripsPerDay * planDays / 7) + extraTickets. Multi-pass counts ceil(planDays / 3) for 3-Day and ceil(planDays / 7) for 7-Day assume consecutive-day coverage across the selected window."
    ]
  },
  "ruleSets": [
    {
      "id": "sa-rpt-darb-2024-2026",
      "from": "2024-12-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "rpt2026"
    }
  ],
  "format": {
    "currency": "SAR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "fareTier",
      "type": "enum",
      "options": [
        "standard",
        "first",
        "concession",
        "first_concession"
      ],
      "default": "standard",
      "privacy": "public",
      "required": true
    },
    {
      "id": "planDays",
      "type": "integer",
      "min": "1",
      "max": "30",
      "default": "30",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "weekdayDays",
      "type": "integer",
      "min": "0",
      "max": "5",
      "default": "5",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "weekendDays",
      "type": "integer",
      "min": "0",
      "max": "2",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "tripsPerDay",
      "type": "integer",
      "min": "1",
      "max": "6",
      "default": "2",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "extraTickets",
      "type": "integer",
      "min": "0",
      "max": "40",
      "default": "2",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "occasional-2h",
      "kind": "synthetic",
      "values": {
        "fareTier": "standard",
        "planDays": "30",
        "weekdayDays": "2",
        "weekendDays": "0",
        "tripsPerDay": "2",
        "extraTickets": "2"
      }
    },
    {
      "id": "short-trip-3d",
      "kind": "synthetic",
      "values": {
        "fareTier": "standard",
        "planDays": "3",
        "weekdayDays": "5",
        "weekendDays": "2",
        "tripsPerDay": "3",
        "extraTickets": "0"
      }
    },
    {
      "id": "daily-30d",
      "kind": "synthetic",
      "values": {
        "fareTier": "standard",
        "planDays": "30",
        "weekdayDays": "5",
        "weekendDays": "0",
        "tripsPerDay": "2",
        "extraTickets": "2"
      }
    },
    {
      "id": "first-class-30d",
      "kind": "synthetic",
      "values": {
        "fareTier": "first",
        "planDays": "30",
        "weekdayDays": "5",
        "weekendDays": "1",
        "tripsPerDay": "2",
        "extraTickets": "0"
      }
    }
  ],
  "params": {
    "rpt2026": {
      "minPlanDays": "1",
      "maxPlanDays": "30",
      "maxWeekdayDays": "5",
      "maxWeekendDays": "2",
      "minTripsPerDay": "1",
      "maxTripsPerDay": "6",
      "maxExtraTickets": "40",
      "darbCardFeeHalalas": "1000",
      "tariffs": {
        "standard": {
          "ticket2hHalalas": "400",
          "pass3dHalalas": "2000",
          "pass7dHalalas": "4000",
          "pass30dHalalas": "14000"
        },
        "first": {
          "ticket2hHalalas": "1000",
          "pass3dHalalas": "5000",
          "pass7dHalalas": "10000",
          "pass30dHalalas": "35000"
        },
        "concession": {
          "ticket2hHalalas": "200",
          "pass3dHalalas": "1000",
          "pass7dHalalas": "2000",
          "pass30dHalalas": "7000"
        },
        "first_concession": {
          "ticket2hHalalas": "500",
          "pass3dHalalas": "2500",
          "pass7dHalalas": "5000",
          "pass30dHalalas": "17500"
        }
      }
    }
  },
  "nodes": [
    {
      "id": "checkedPlanDays",
      "op": "round.clamp",
      "args": [
        "$in.planDays"
      ],
      "hardMin": "$p.minPlanDays",
      "hardMax": "$p.maxPlanDays",
      "errorField": "planDays"
    },
    {
      "id": "checkedWeekdayDays",
      "op": "round.clamp",
      "args": [
        "$in.weekdayDays"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxWeekdayDays",
      "errorField": "weekdayDays"
    },
    {
      "id": "checkedWeekendDays",
      "op": "round.clamp",
      "args": [
        "$in.weekendDays"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxWeekendDays",
      "errorField": "weekendDays"
    },
    {
      "id": "checkedTripsPerDay",
      "op": "round.clamp",
      "args": [
        "$in.tripsPerDay"
      ],
      "hardMin": "$p.minTripsPerDay",
      "hardMax": "$p.maxTripsPerDay",
      "errorField": "tripsPerDay"
    },
    {
      "id": "checkedExtraTickets",
      "op": "round.clamp",
      "args": [
        "$in.extraTickets"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxExtraTickets",
      "errorField": "extraTickets"
    },
    {
      "id": "ticket2hHalalas",
      "op": "lookup.exact",
      "args": [
        "$p.tariffs",
        "$in.fareTier"
      ],
      "field": "ticket2hHalalas"
    },
    {
      "id": "pass3dHalalas",
      "op": "lookup.exact",
      "args": [
        "$p.tariffs",
        "$in.fareTier"
      ],
      "field": "pass3dHalalas"
    },
    {
      "id": "pass7dHalalas",
      "op": "lookup.exact",
      "args": [
        "$p.tariffs",
        "$in.fareTier"
      ],
      "field": "pass7dHalalas"
    },
    {
      "id": "pass30dHalalas",
      "op": "lookup.exact",
      "args": [
        "$p.tariffs",
        "$in.fareTier"
      ],
      "field": "pass30dHalalas"
    },
    {
      "id": "weeklyTravelDays",
      "op": "math.add",
      "args": [
        "$n.checkedWeekdayDays",
        "$n.checkedWeekendDays"
      ]
    },
    {
      "id": "weeklyTickets",
      "op": "math.mul",
      "args": [
        "$n.weeklyTravelDays",
        "$n.checkedTripsPerDay"
      ]
    },
    {
      "id": "scheduledTickets",
      "op": "math.mulDivRound",
      "args": [
        "$n.weeklyTickets",
        "$n.checkedPlanDays",
        {
          "int": "7"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "totalTickets",
      "op": "math.add",
      "args": [
        "$n.scheduledTickets",
        "$n.checkedExtraTickets"
      ]
    },
    {
      "id": "cost2hHalalas",
      "op": "math.mul",
      "args": [
        "$n.totalTickets",
        "$n.ticket2hHalalas"
      ]
    },
    {
      "id": "pass3dCount",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedPlanDays",
        {
          "int": "1"
        },
        {
          "int": "3"
        }
      ],
      "rounding": "CEIL"
    },
    {
      "id": "cost3dHalalas",
      "op": "math.mul",
      "args": [
        "$n.pass3dCount",
        "$n.pass3dHalalas"
      ]
    },
    {
      "id": "pass7dCount",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedPlanDays",
        {
          "int": "1"
        },
        {
          "int": "7"
        }
      ],
      "rounding": "CEIL"
    },
    {
      "id": "cost7dHalalas",
      "op": "math.mul",
      "args": [
        "$n.pass7dCount",
        "$n.pass7dHalalas"
      ]
    },
    {
      "id": "cost30dHalalas",
      "op": "math.add",
      "args": [
        "$n.pass30dHalalas",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "min2h3d",
      "op": "math.min",
      "args": [
        "$n.cost2hHalalas",
        "$n.cost3dHalalas"
      ]
    },
    {
      "id": "min7d30d",
      "op": "math.min",
      "args": [
        "$n.cost7dHalalas",
        "$n.cost30dHalalas"
      ]
    },
    {
      "id": "bestCostHalalas",
      "op": "math.min",
      "args": [
        "$n.min2h3d",
        "$n.min7d30d"
      ]
    },
    {
      "id": "is2hBest",
      "op": "logic.eq",
      "args": [
        "$n.cost2hHalalas",
        "$n.bestCostHalalas"
      ]
    },
    {
      "id": "is3dBest",
      "op": "logic.eq",
      "args": [
        "$n.cost3dHalalas",
        "$n.bestCostHalalas"
      ]
    },
    {
      "id": "is7dBest",
      "op": "logic.eq",
      "args": [
        "$n.cost7dHalalas",
        "$n.bestCostHalalas"
      ]
    },
    {
      "id": "code7dOr30d",
      "op": "logic.if",
      "args": [
        "$n.is7dBest",
        {
          "int": "2"
        },
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "code3dOrLonger",
      "op": "logic.if",
      "args": [
        "$n.is3dBest",
        {
          "int": "1"
        },
        "$n.code7dOr30d"
      ]
    },
    {
      "id": "cheapestOptionCode",
      "op": "logic.if",
      "args": [
        "$n.is2hBest",
        {
          "int": "0"
        },
        "$n.code3dOrLonger"
      ]
    },
    {
      "id": "minWithout2h",
      "op": "math.min",
      "args": [
        "$n.cost3dHalalas",
        "$n.min7d30d"
      ]
    },
    {
      "id": "minWithout3d",
      "op": "math.min",
      "args": [
        "$n.cost2hHalalas",
        "$n.min7d30d"
      ]
    },
    {
      "id": "minWithout7d",
      "op": "math.min",
      "args": [
        "$n.min2h3d",
        "$n.cost30dHalalas"
      ]
    },
    {
      "id": "minWithout30d",
      "op": "math.min",
      "args": [
        "$n.min2h3d",
        "$n.cost7dHalalas"
      ]
    },
    {
      "id": "second7dOr30d",
      "op": "logic.if",
      "args": [
        "$n.is7dBest",
        "$n.minWithout7d",
        "$n.minWithout30d"
      ]
    },
    {
      "id": "second3dOrLonger",
      "op": "logic.if",
      "args": [
        "$n.is3dBest",
        "$n.minWithout3d",
        "$n.second7dOr30d"
      ]
    },
    {
      "id": "secondBestCostHalalas",
      "op": "logic.if",
      "args": [
        "$n.is2hBest",
        "$n.minWithout2h",
        "$n.second3dOrLonger"
      ]
    },
    {
      "id": "savingsVsNextBestHalalas",
      "op": "math.sub",
      "args": [
        "$n.secondBestCostHalalas",
        "$n.bestCostHalalas"
      ]
    },
    {
      "id": "savingsVs2hHalalas",
      "op": "math.sub",
      "args": [
        "$n.cost2hHalalas",
        "$n.bestCostHalalas"
      ]
    },
    {
      "id": "effectiveDailyCostHalalas",
      "op": "math.divRound",
      "args": [
        "$n.bestCostHalalas",
        "$n.checkedPlanDays"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "breakEven3dTickets",
      "op": "math.divRound",
      "args": [
        "$n.pass3dHalalas",
        "$n.ticket2hHalalas"
      ],
      "rounding": "CEIL"
    },
    {
      "id": "breakEven7dTickets",
      "op": "math.divRound",
      "args": [
        "$n.pass7dHalalas",
        "$n.ticket2hHalalas"
      ],
      "rounding": "CEIL"
    },
    {
      "id": "breakEven30dTickets",
      "op": "math.divRound",
      "args": [
        "$n.pass30dHalalas",
        "$n.ticket2hHalalas"
      ],
      "rounding": "CEIL"
    }
  ],
  "outputs": [
    {
      "id": "ticket2hHalalas",
      "ref": "$n.ticket2hHalalas",
      "type": "money"
    },
    {
      "id": "pass3dHalalas",
      "ref": "$n.pass3dHalalas",
      "type": "money"
    },
    {
      "id": "pass7dHalalas",
      "ref": "$n.pass7dHalalas",
      "type": "money"
    },
    {
      "id": "pass30dHalalas",
      "ref": "$n.pass30dHalalas",
      "type": "money"
    },
    {
      "id": "weeklyTravelDays",
      "ref": "$n.weeklyTravelDays",
      "type": "integer"
    },
    {
      "id": "weeklyTickets",
      "ref": "$n.weeklyTickets",
      "type": "integer"
    },
    {
      "id": "scheduledTickets",
      "ref": "$n.scheduledTickets",
      "type": "integer"
    },
    {
      "id": "totalTickets",
      "ref": "$n.totalTickets",
      "type": "integer"
    },
    {
      "id": "cost2hHalalas",
      "ref": "$n.cost2hHalalas",
      "type": "money"
    },
    {
      "id": "pass3dCount",
      "ref": "$n.pass3dCount",
      "type": "integer"
    },
    {
      "id": "cost3dHalalas",
      "ref": "$n.cost3dHalalas",
      "type": "money"
    },
    {
      "id": "pass7dCount",
      "ref": "$n.pass7dCount",
      "type": "integer"
    },
    {
      "id": "cost7dHalalas",
      "ref": "$n.cost7dHalalas",
      "type": "money"
    },
    {
      "id": "cost30dHalalas",
      "ref": "$n.cost30dHalalas",
      "type": "money"
    },
    {
      "id": "cheapestOptionCode",
      "ref": "$n.cheapestOptionCode",
      "type": "integer"
    },
    {
      "id": "bestCostHalalas",
      "ref": "$n.bestCostHalalas",
      "type": "money"
    },
    {
      "id": "secondBestCostHalalas",
      "ref": "$n.secondBestCostHalalas",
      "type": "money"
    },
    {
      "id": "savingsVsNextBestHalalas",
      "ref": "$n.savingsVsNextBestHalalas",
      "type": "money"
    },
    {
      "id": "savingsVs2hHalalas",
      "ref": "$n.savingsVs2hHalalas",
      "type": "money"
    },
    {
      "id": "effectiveDailyCostHalalas",
      "ref": "$n.effectiveDailyCostHalalas",
      "type": "money"
    },
    {
      "id": "breakEven3dTickets",
      "ref": "$n.breakEven3dTickets",
      "type": "integer"
    },
    {
      "id": "breakEven7dTickets",
      "ref": "$n.breakEven7dTickets",
      "type": "integer"
    },
    {
      "id": "breakEven30dTickets",
      "ref": "$n.breakEven30dTickets",
      "type": "integer"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "bestCostHalalas",
          "savingsVsNextBestHalalas",
          "effectiveDailyCostHalalas",
          "breakEven30dTickets"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "SA-RPT-01-DEFAULT-DAILY-30D-STANDARD",
      "SA-RPT-02-OCCASIONAL-2H-WINS",
      "SA-RPT-03-SHORT-TRIP-3D-WINS",
      "SA-RPT-04-FIRST-CLASS-30D-WINS",
      "SA-RPT-05-WEEKLY-7D-VISITOR-WINS",
      "SA-RPT-06-TWO-WEEK-ROTATION-7D-WINS",
      "SA-RPT-07-CONCESSION-STUDENT-30D-WINS",
      "SA-RPT-08-3D-CLIFF-5-TICKETS-EXACT-TIE",
      "SA-RPT-09-3D-CLIFF-6-TICKETS-PASS-WINS",
      "SA-RPT-10-7D-CLIFF-10-TICKETS-EXACT-TIE",
      "SA-RPT-11-7D-CLIFF-11-TICKETS-PASS-WINS",
      "SA-RPT-12-30D-CLIFF-35-TICKETS-EXACT-TIE",
      "SA-RPT-13-30D-CLIFF-36-TICKETS-PASS-WINS",
      "SA-RPT-14-ZERO-TICKETS-BOUNDARY",
      "SA-RPT-15-MAX-BOUNDARY-FIRST-CLASS-30D",
      "SA-RPT-16-PLAN-21D-7D-BEATS-30D-CLIFF",
      "SA-RPT-17-FIRST-CLASS-50PCT-CONCESSION-30D"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
