var grupos: any;
const MapIngredients = (ing: string[], removeIngredient, bol): string[] => {
  return (
    <table className="w-full border-collapse text-main">
      <thead>
        <tr className="bg-card">
          <th
            className={
              "p-3 text-left border-board" + (bol ? " rounded-tl-md" : "")
            }
          >
            Ingrediente
          </th>
          <th className="p-3 text-left border-board">Cantidad</th>
          <th className="p-3 text-left border-board">Unidad</th>
          <th
            className={
              "p-3 text-center border-board" + (bol ? " rounded-tr-md" : "")
            }
          >
            Eliminar
          </th>
        </tr>
      </thead>
      <tbody>
        {ing.map((ingredient, index) => (
          <tr key={index}>
            <td className="p-2.5 border-sboard">{ingredient.name}</td>
            <td className="p-2.5 border-sboard">{ingredient.amount}</td>
            <td className="p-2.5 border-sboard overflow-hidden whitespace-nowrap">
              {ingredient.unit}
            </td>
            <td className="p-2.5 border-sboard">
              <button
                type="button"
                onClick={() =>
                  removeIngredient(ingredient.name + ingredient.section)
                }
                className="w-full px-2.5 rounded-md bg-red-500 text-white font-bold cursor-pointer "
              >
                X
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default function IngBoard({
  ingredients,
  onIngredientsChange,
  sections,
  setSections,
  hasSections,
}) {
  const removeIngredient = (name) => {
    onIngredientsChange(ingredients.filter((e) => e.name + e.section !== name));
  };
  const removeSection = (sectionName: string) => {
    setSections(sections.filter((s) => s !== sectionName));

    // Remover el ingrediente en esa sección
    const filtered = ingredients.filter((ing) => ing.section !== sectionName);
    onIngredientsChange(filtered);
  };
  if (hasSections) {
    grupos = ingredients.reduce((acc, item) => {
      const key = item.section;
      if (!acc[key]) acc[key] = [];
      acc[key].push(item);
      return acc;
    }, {});
  }
  if (hasSections && ingredients?.length > 0) {
    return (
      <div className="mt-5 mx-auto ">
        <div className="sticky top-30 z-40">
          {Object.entries(grupos).map(([section, items]) => (
            <div key={section}>
              <h3 className="seccion-titles">
                {section}{" "}
                <button
                  type="button"
                  onClick={() => removeSection(section)}
                  className="cursor-pointer seccion-delete"
                >
                  X
                </button>
              </h3>
              {MapIngredients(items, removeIngredient)}
            </div>
          ))}
        </div>
      </div>
    );
  } else if (ingredients?.length > 0) {
    return (
      <div className="mt-5 mx-auto ">
        <div className="sticky top-30 z-40">
          {MapIngredients(ingredients, removeIngredient, true)}
        </div>
      </div>
    );
  } else if (sections.length > 0) {
    
    return (
      <div className="mt-5 mx-auto ">
        <div className="sticky top-30 z-40">
          {sections.map((item, i) => (
            <h3 className="seccion-list" key={i}>
              {item}{" "}
              <button
                type="button"
                onClick={() => removeSection(item)}
                className="cursor-pointer seccion-list-delete"
              >
                X
              </button>
            </h3>
          ))}
        </div>
      </div>
    );
  } else {
    return null;
  }
}
