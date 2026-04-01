import { useState, useMemo } from "react";
import { marked } from "marked";
import DOMPurify from "dompurify";

marked.use({ gfm: true, breaks: true });

const starterIngredients = [
  "chicken, garlic, lemon, olive oil",
  "rice, eggs, peas, soy sauce, carrots",
  "chickpeas, tomato, onion, cumin, spinach",
];

function App() {
  const [ingredients, setIngredients] = useState("");
  const [recipe, setRecipe] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const userIngredients = DOMPurify.sanitize(ingredients.trim(), {
      ALLOWED_TAGS: [],
      ALLOWED_ATTR: [],
    });
    if (!userIngredients) {
      setError("Please enter some ingredients first.");
      return;
    }

    setError("");
    setRecipe("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/recipe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ingredients: userIngredients,
        }),
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(payload?.error || "Failed to generate recipe.");
      }

      const output = payload?.recipe?.trim();
      if (!output) {
        setError("The AI response was empty. Try again with more ingredients.");
        return;
      }

      setRecipe(output);
    } catch (requestError) {
      setError(
        requestError?.message ||
          "Something went wrong while generating your recipe.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const applyStarterPrompt = (value) => {
    setIngredients(value);
    setError("");
  };

  const recipeHtml = useMemo(() => {
    if (!recipe) return "";
    return DOMPurify.sanitize(marked.parse(recipe));
  }, [recipe]);

  return (
    <>
      <header className="bg-board text-chalk border-b-4 border-mustard overflow-hidden">
        <div className="h-0.75 bg-[linear-gradient(90deg,transparent,rgba(201,138,20,0.7)_40%,rgba(201,138,20,0.7)_60%,transparent)]" />

        <div className="flex flex-col items-center gap-3 px-6 pt-6 pb-5">
          <div className="flex items-center justify-center w-24 h-24 rounded-full bg-[rgba(201,138,20,0.08)] ring-2 ring-[rgba(201,138,20,0.25)] shadow-[0_0_28px_rgba(201,138,20,0.25)]">
              <img
                src="/logo.png"
                alt="MasterChef logo"
                className="w-18 h-18 object-contain drop-shadow-[0_3px_10px_rgba(0,0,0,0.5)] transition-transform duration-700 ease-in-out group-hover:scale-110 animate-[zoomInOut_1.6s_ease-in-out_infinite]"
              />
          </div>

          <h1 className="m-0 font-chalk text-[clamp(2.4rem,7vw,3.8rem)] font-bold leading-none text-white tracking-[0.04em]">
            MasterChef
          </h1>

          <div className="flex items-center gap-3 w-full max-w-sm">
            <span className="flex-1 h-px bg-[rgba(201,138,20,0.45)]" />
            <p className="m-0 text-[0.7rem] tracking-[0.22em] uppercase text-mustard font-medium whitespace-nowrap">
              AI-Powered Kitchen &middot; Open 24/7
            </p>
            <span className="flex-1 h-px bg-[rgba(201,138,20,0.45)]" />
          </div>

          <p className="m-0 max-w-[46ch] text-center font-chalk text-[clamp(0.9rem,2vw,1.1rem)] text-[rgba(240,230,200,0.42)] leading-relaxed">
            Tell us what&rsquo;s in your kitchen &mdash; we&rsquo;ll cook up a
            dish worth serving.
          </p>
        </div>
      </header>

      <main className="w-[min(740px,calc(100%-2rem))] mx-auto mt-8 pb-12">
        <section
          className="flex items-center justify-center gap-[0.6rem] mb-[1.6rem] flex-wrap"
          aria-label="How it works"
        >
          <div className="flex items-center gap-[0.55rem] bg-board rounded-full py-[0.45rem] pr-[0.9rem] pl-2">
            <span className="w-6 h-6 rounded-full bg-mustard text-ink text-[0.78rem] font-bold flex items-center justify-center shrink-0">
              1
            </span>
            <p className="m-0 text-[0.82rem] text-chalk whitespace-nowrap">
              List your available ingredients
            </p>
          </div>
          <div className="text-mustard text-base opacity-50">→</div>
          <div className="flex items-center gap-[0.55rem] bg-board rounded-full py-[0.45rem] pr-[0.9rem] pl-2">
            <span className="w-6 h-6 rounded-full bg-mustard text-ink text-[0.78rem] font-bold flex items-center justify-center shrink-0">
              2
            </span>
            <p className="m-0 text-[0.82rem] text-chalk whitespace-nowrap">
              Fire the kitchen
            </p>
          </div>
          <div className="text-mustard text-base opacity-50">→</div>
          <div className="flex items-center gap-[0.55rem] bg-board rounded-full py-[0.45rem] pr-[0.9rem] pl-2">
            <span className="w-6 h-6 rounded-full bg-mustard text-ink text-[0.78rem] font-bold flex items-center justify-center shrink-0">
              3
            </span>
            <p className="m-0 text-[0.82rem] text-chalk whitespace-nowrap">
              Get your full step-by-step recipe
            </p>
          </div>
        </section>

        <div className="flex flex-col gap-[1.2rem]">
          <form
            onSubmit={handleSubmit}
            className="bg-board rounded-2xl p-[1.6rem] grid gap-4 shadow-[0_7px_0_#0e1008,0_16px_36px_rgba(0,0,0,0.28)]"
          >
            <div className="flex items-center justify-center gap-[0.65rem]">
              <span className="text-mustard text-[0.9rem]">— ✦ —</span>
              <span className="font-chalk text-[1.4rem] text-chalk tracking-[0.03em] whitespace-nowrap">
                What&rsquo;s in your kitchen?
              </span>
              <span className="text-mustard text-[0.9rem]">— ✦ —</span>
            </div>

            <textarea
              id="ingredients"
              value={ingredients}
              onChange={(event) => setIngredients(event.target.value)}
              placeholder="e.g. chicken, garlic, lemon, olive oil, rosemary..."
              rows={4}
              className="w-full resize-y min-h-27.5 border-2 border-dashed border-[rgba(240,230,200,0.25)] rounded-[0.6rem] px-[0.95rem] py-[0.9rem] font-chalk text-[1.1rem] leading-[1.55] text-chalk bg-[#1a1e0f] caret-mustard transition-[border-color,box-shadow] duration-180 ease-linear placeholder:text-[rgba(240,230,200,0.28)] focus:outline-none focus:border-mustard focus:shadow-[0_0_0_3px_rgba(201,138,20,0.16)]"
            />

            <p className="m-0 text-[0.76rem] tracking-[0.12em] uppercase text-[rgba(240,230,200,0.45)]">
              or try a quick order →
            </p>
            <div className="flex flex-wrap gap-2" aria-label="Starter prompts">
              {starterIngredients.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="border border-[rgba(240,230,200,0.18)] bg-[rgba(255,255,255,0.05)] text-[rgba(240,230,200,0.7)] rounded-full py-[0.38rem] px-[0.78rem] font-body text-[0.84rem] cursor-pointer transition-colors duration-180 ease-linear hover:bg-[rgba(201,138,20,0.18)] hover:border-mustard hover:text-chalk"
                  onClick={() => applyStarterPrompt(item)}
                >
                  {item}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={`border-none rounded-[0.6rem] py-[0.9rem] px-4 font-chalk text-[1.4rem] font-bold tracking-[0.03em] text-white bg-rust cursor-pointer shadow-[0_5px_0_#9e3110,0_8px_20px_rgba(0,0,0,0.28)] transition-[transform,box-shadow] duration-120 ease-linear${isLoading ? " opacity-65 cursor-not-allowed" : " hover:-translate-y-0.5 hover:shadow-[0_7px_0_#9e3110,0_14px_26px_rgba(0,0,0,0.28)] active:translate-y-0.75 active:shadow-[0_2px_0_#9e3110,0_4px_10px_rgba(0,0,0,0.2)]"}`}
            >
              {isLoading ? "👨\u200d🍳 Cooking..." : "🔥 Fire the kitchen!"}
            </button>

            {error && <p className="m-0 text-[0.9rem] text-red-400">{error}</p>}
          </form>

          {isLoading && (
            <div
              className="flex flex-col items-center gap-4 py-12 px-6 bg-board rounded-2xl shadow-[0_7px_0_#0e1008,0_16px_36px_rgba(0,0,0,0.28)]"
              aria-label="Generating recipe"
            >
              <div className="flex flex-col items-center gap-[0.4rem]">
                <span className="text-[3.2rem] block animate-pan-rock origin-bottom">
                  🍳
                </span>
                <div className="flex gap-[0.55rem] h-8 items-end">
                  <span className="w-1 rounded bg-[rgba(240,230,200,0.35)] h-2.5 animate-steam-rise [animation-delay:0s]" />
                  <span className="w-1 rounded bg-[rgba(240,230,200,0.35)] h-4 animate-steam-rise [animation-delay:0.2s]" />
                  <span className="w-1 rounded bg-[rgba(240,230,200,0.35)] h-2.5 animate-steam-rise [animation-delay:0.4s]" />
                </div>
              </div>
              <p className="m-0 font-chalk text-[1.4rem] text-chalk tracking-[0.03em]">
                The kitchen is firing&hellip;
              </p>
            </div>
          )}

          {recipeHtml && !isLoading && (
            <article
              className="bg-cream rounded-2xl overflow-hidden shadow-[0_7px_0_#c4ac85,0_16px_36px_rgba(0,0,0,0.14)] flex flex-col"
              aria-live="polite"
            >
              <div className="bg-mustard py-3 px-[1.4rem] flex items-center">
                <span className="font-chalk text-[1.45rem] font-bold text-ink tracking-[0.02em]">
                  Today&rsquo;s Recipe
                </span>
              </div>
              <div
                className="recipe-body py-[1.3rem] px-6 animate-rise-in"
                dangerouslySetInnerHTML={{ __html: recipeHtml }}
              />
            </article>
          )}
        </div>
      </main>

      <footer className="text-center py-6 px-4 text-[0.82rem] text-ink-soft border-t border-dashed border-tan tracking-[0.05em]">
        <span>MasterChef AI &middot; 2026</span>
      </footer>
    </>
  );
}

export default App;
