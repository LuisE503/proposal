// shopping list functionality
// saves ingredients to localstorage so user can build a shopping list from recipes

const ShoppingList = {
    STORAGE_KEY: 'recipe_explorer_shopping_list',

    // get all items in the shopping list
    getItems: () => {
        const stored = localStorage.getItem(ShoppingList.STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    },

    // add ingredients to the list
    // also checks for duplicates so you dont add the same thing twice
    addItems: (newItems) => {
        let items = ShoppingList.getItems();
        
        newItems.forEach(newItem => {
            // check if item already exists (using normalized names to catch similar items)
            const existingIndex = items.findIndex(i => 
                Utils.normalizeIngredient(i.item) === Utils.normalizeIngredient(newItem.item)
            );

            if (existingIndex > -1) {
                // if it exists already, just add where its from so user knows
                if (!items[existingIndex].sourceRecipe.includes(newItem.sourceRecipe)) {
                    items[existingIndex].sourceRecipe += `, ${newItem.sourceRecipe}`;
                }
                // could also try to add quantities but thats complicated bc they're strings
            } else {
                items.push({
                    ...newItem,
                    checked: false
                });
            }
        });

        localStorage.setItem(ShoppingList.STORAGE_KEY, JSON.stringify(items));
    },

    // toggle checked state (for when youre at the store)
    toggleItem: (index) => {
        const items = ShoppingList.getItems();
        if (items[index]) {
            items[index].checked = !items[index].checked;
            localStorage.setItem(ShoppingList.STORAGE_KEY, JSON.stringify(items));
        }
    },

    // remove single item from list
    removeItem: (index) => {
        const items = ShoppingList.getItems();
        items.splice(index, 1);
        localStorage.setItem(ShoppingList.STORAGE_KEY, JSON.stringify(items));
    },

    // clear the whole list
    clearList: () => {
        localStorage.removeItem(ShoppingList.STORAGE_KEY);
    },

    // get list as plain text - good for copying
    getListAsText: () => {
        const items = ShoppingList.getItems();
        if (items.length === 0) return '';
        return items.map(i => `[${i.checked ? 'x' : ' '}] ${i.quantity ? i.quantity + ' ' : ''}${i.item}`).join('\n');
    },

    // download the list as json file
    exportJSON: () => {
        const items = ShoppingList.getItems();
        if (items.length === 0) return Utils.showMessage('List is empty', 'error');
        // create a download link and click it
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(items, null, 2));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", "shopping_list.json");
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
        Utils.showMessage('Shopping list exported!', 'success');
    }
};
