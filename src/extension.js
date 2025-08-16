"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
/**
 * Auto-correct user-typed MotorMusic notes:
 * - Single letter a-g → capitalized
 * - Optional accidental (# or b)
 * - Optional octave number (default 4)
 */
function buildAutoCorrect(input) {
    const noteRegex = /^([a-gA-G])([#b]?)(\d+)?$/;
    const match = input.match(noteRegex);
    if (!match)
        return input; // not a note, leave unchanged
    let [_, note, accidental, octave] = match;
    note = note.toUpperCase();
    if (!octave)
        octave = "4";
    return `${note}${accidental}${octave}`;
}
function activate(context) {
    console.log('MotorMusic extension is now active!');
    // Completion provider for note autocorrect and pitspec
    const provider = vscode.languages.registerCompletionItemProvider({ language: 'music', scheme: 'file' }, {
        provideCompletionItems(document, position) {
            var _a;
            const linePrefix = document.lineAt(position).text.substring(0, position.character);
            const words = linePrefix.split(/\s+/);
            const lastWord = (_a = words[words.length - 1]) !== null && _a !== void 0 ? _a : '';
            const completions = [];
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
    ...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#b');
    context.subscriptions.push(provider);
}
function deactivate() {
    console.log('MotorMusic extension is now deactivated.');
}
//# sourceMappingURL=extension.js.map