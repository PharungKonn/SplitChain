import { useMemo, useState } from "react";
import {
  Filter,
  Plus,
  ReceiptText,
  Search,
} from "lucide-react";

import {
  dateTime,
  eth,
  shortAddress,
} from "../utils/format.js";

export default function Expenses({
  data,
  displayName,
  openExpense,
}) {
  const {
    selectedGroup: group,
    expenses = [],
  } = data;

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");

  /*
   * IMPORTANT:
   * ethers can return a Result object instead of a normal Array.
   * Convert it to a plain array before filtering/sorting.
   */
  const expenseList = useMemo(() => {
    return Array.from(expenses ?? []);
  }, [expenses]);

  const filteredExpenses = useMemo(() => {
    const search = query.trim().toLowerCase();

    return expenseList
      .filter((expense) => {
        const title = String(
          expense?.title ?? ""
        ).toLowerCase();

        const matchesSearch =
          !search || title.includes(search);

        const splitType = Number(
          expense?.splitType ?? 0
        );

        const matchesFilter =
          filter === "all" ||
          (filter === "equal" &&
            splitType === 0) ||
          (filter === "exact" &&
            splitType === 1);

        return (
          matchesSearch &&
          matchesFilter
        );
      })

      /*
       * Do NOT use reverse() directly
       * on the ethers Result object.
       *
       * sort() happens here on our
       * normal copied JavaScript array.
       */
      .sort((a, b) => {
        return (
          Number(b?.timestamp ?? 0) -
          Number(a?.timestamp ?? 0)
        );
      });
  }, [
    expenseList,
    query,
    filter,
  ]);

  const totalVolume = useMemo(() => {
    return expenseList.reduce(
      (sum, expense) => {
        try {
          return (
            sum +
            BigInt(expense?.amount ?? 0)
          );
        } catch {
          return sum;
        }
      },
      0n
    );
  }, [expenseList]);

  const equalCount = useMemo(() => {
    return expenseList.filter(
      (expense) =>
        Number(
          expense?.splitType ?? 0
        ) === 0
    ).length;
  }, [expenseList]);

  const exactCount = useMemo(() => {
    return expenseList.filter(
      (expense) =>
        Number(
          expense?.splitType ?? 0
        ) === 1
    ).length;
  }, [expenseList]);

  return (
    <div className="pageStack">

      {/* ===================================================
          PAGE HEADER
          =================================================== */}

      <div className="pageTitle row">
        <div>
          <span className="eyebrow">
            Ledger
          </span>

          <h1>Expenses</h1>

          <p>
            {group
              ? `All expenses recorded for ${group.name}.`
              : "Select a group to see expenses."}
          </p>
        </div>

        {group?.active && (
          <button
            type="button"
            className="primaryButton"
            onClick={openExpense}
          >
            <Plus size={17} />

            Add expense
          </button>
        )}
      </div>

      {/* ===================================================
          NO GROUP
          =================================================== */}

      {!group && (
        <section className="panel">
          <div className="inlineEmpty tall">
            <ReceiptText size={28} />

            <strong>
              No group selected
            </strong>

            <p>
              Select a group to view
              its expenses.
            </p>
          </div>
        </section>
      )}

      {/* ===================================================
          GROUP CONTENT
          =================================================== */}

      {group && (
        <>

          {/* ===============================================
              STAT CARDS
              =============================================== */}

          <div className="miniStats">

            <div>
              <span>
                Total volume
              </span>

              <strong>
                {eth(totalVolume)}
              </strong>
            </div>

            <div>
              <span>
                Expenses
              </span>

              <strong>
                {expenseList.length}
              </strong>
            </div>

            <div>
              <span>
                Equal splits
              </span>

              <strong>
                {equalCount}
              </strong>
            </div>

            <div>
              <span>
                Exact splits
              </span>

              <strong>
                {exactCount}
              </strong>
            </div>

          </div>

          {/* ===============================================
              EXPENSE TABLE
              =============================================== */}

          <section className="panel">

            {/* Toolbar */}

            <div className="toolbar">

              <div className="searchBox grow">
                <Search size={16} />

                <input
                  value={query}
                  onChange={(event) =>
                    setQuery(
                      event.target.value
                    )
                  }
                  placeholder="Search expenses"
                />
              </div>

              <div className="filterTabs">
                <Filter size={15} />

                <button
                  type="button"
                  className={
                    filter === "all"
                      ? "active"
                      : ""
                  }
                  onClick={() =>
                    setFilter("all")
                  }
                >
                  All
                </button>

                <button
                  type="button"
                  className={
                    filter === "equal"
                      ? "active"
                      : ""
                  }
                  onClick={() =>
                    setFilter("equal")
                  }
                >
                  Equal
                </button>

                <button
                  type="button"
                  className={
                    filter === "exact"
                      ? "active"
                      : ""
                  }
                  onClick={() =>
                    setFilter("exact")
                  }
                >
                  Exact
                </button>
              </div>

            </div>

            {/* Table */}

            <div className="expenseTable">

              <div className="tableHead">
                <span>Expense</span>
                <span>Paid by</span>
                <span>Split</span>
                <span>Date</span>
                <span>Amount</span>
              </div>

              {filteredExpenses.length >
              0 ? (
                filteredExpenses.map(
                  (expense) => {
                    const splitType =
                      Number(
                        expense?.splitType ??
                          0
                      );

                    const id =
                      expense?.id?.toString?.() ??
                      String(
                        expense?.timestamp ??
                          Math.random()
                      );

                    return (
                      <div
                        className="expenseRow"
                        key={id}
                      >

                        {/* Expense */}

                        <div className="expenseName">
                          <div className="activityIcon expense">
                            <ReceiptText
                              size={16}
                            />
                          </div>

                          <div>
                            <strong>
                              {expense?.title ||
                                "Untitled expense"}
                            </strong>

                            <small>
                              Expense #
                              {Number(
                                expense?.id ??
                                  0
                              ) + 1}
                            </small>
                          </div>
                        </div>

                        {/* Paid by */}

                        <div>
                          <strong>
                            {displayName?.(
                              expense?.paidBy
                            ) ||
                              shortAddress(
                                expense?.paidBy
                              )}
                          </strong>

                          <small>
                            {shortAddress(
                              expense?.paidBy
                            )}
                          </small>
                        </div>

                        {/* Split type */}

                        <span
                          className={
                            splitType === 0
                              ? "splitPill equal"
                              : "splitPill exact"
                          }
                        >
                          {splitType === 0
                            ? "Equal"
                            : "Exact"}
                        </span>

                        {/* Date */}

                        <span>
                          {dateTime(
                            expense?.timestamp ??
                              0
                          )}
                        </span>

                        {/* Amount */}

                        <b>
                          {eth(
                            expense?.amount ??
                              0
                          )}
                        </b>

                      </div>
                    );
                  }
                )
              ) : (
                <div className="inlineEmpty tall">
                  <ReceiptText
                    size={26}
                  />

                  <strong>
                    No matching expenses
                  </strong>

                  <p>
                    Add an expense or
                    change your filters.
                  </p>
                </div>
              )}

            </div>

          </section>

        </>
      )}
    </div>
  );
}