import * as vscode from 'vscode';

/**
 * Auto-correct user-typed MotorMusic notes:
 * - Single letter a-g → capitalized
 * - Optional accidental (# or b)
 * - Optional octave number (default 4)
 */
function buildAutoCorrect(input: string): string {
    const noteRegex = /^([a-gA-G])([#b]?)(\d+)?$/;
    const match = input.match(noteRegex);

    if (!match) return input; // not a note, leave unchanged

    let [_, note, accidental, octave] = match;

    note = note.toUpperCase();
    if (!octave) octave = "4";

    return `${note}${accidental}${octave}`;
}

export function activate(context: vscode.ExtensionContext) {
    console.log('MotorMusic extension is now active!');

    // Completion provider for note autocorrect and pitspec
    const provider = vscode.languages.registerCompletionItemProvider(
        { language: 'music', scheme: 'file' },

        {
            provideCompletionItems(document, position: vscode.Position) {
                const linePrefix = document.lineAt(position).text.substring(0, position.character);
                const words = linePrefix.split(/\s+/);
                const lastWord = words[words.length - 1] ?? '';

                const completions: vscode.CompletionItem[] = [];

                // Autocorrect single letters a-g with optional #/b and number
                const corrected = buildAutoCorrect(lastWord);
                if (corrected !== lastWord) {
                    const item = new vscode.CompletionItem(corrected, vscode.CompletionItemKind.Text);
                    item.detail = "AutoCorrect: Motor Music Note";
                    completions.push(item);
                }

                // Autocomplete pitspec
                if (/^pit(ch)?$/i.test(lastWord)) {
                    const item = new vscode.CompletionItem("PITCH_SPECIFICATION: ()", vscode.CompletionItemKind.Snippet);
                    item.detail = "Insert PITCH_SPECIFICATION block";
                    item.insertText = new vscode.SnippetString("PITCH_SPECIFICATION: ($1)");
                    completions.push(item);
                }

                return completions;
            }
        },

        // Trigger completion on letters, numbers, #, and b
        ...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#b'
    );

    context.subscriptions.push(provider);
}

export function deactivate() {
    console.log('MotorMusic extension is now deactivated.');
}
