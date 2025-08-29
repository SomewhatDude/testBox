import { projectData } from './data.js';

document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();

    const fileTree = document.getElementById('file-tree');
    const fileNameEl = document.getElementById('file-name');
    const fileIconEl = document.getElementById('file-icon');
    const codeBlock = document.getElementById('code-block');

    const fileStructure = {};
    Object.keys(projectData).forEach(path => {
        let currentLevel = fileStructure;
        const parts = path.split('/');
        parts.forEach((part, index) => {
            if (index === parts.length - 1) {
                currentLevel[part] = path;
            } else {
                if (!currentLevel[part]) {
                    currentLevel[part] = {};
                }
                currentLevel = currentLevel[part];
            }
        });
    });

    const createTreeView = (data, container) => {
        Object.entries(data).sort(([aKey, aValue], [bKey, bValue]) => {
            const aIsFolder = typeof aValue === 'object';
            const bIsFolder = typeof bValue === 'object';
            if (aIsFolder !== bIsFolder) return aIsFolder ? -1 : 1;
            return aKey.localeCompare(bKey);
        }).forEach(([name, content]) => {
            if (typeof content === 'object') {
                const folderEl = document.createElement('div');
                folderEl.className = 'tree-folder';
                
                const itemEl = document.createElement('div');
                itemEl.className = 'tree-item';
                itemEl.innerHTML = `
                    <i data-lucide="folder" class="folder-icon text-amber-400"></i>
                    <span>${name}</span>
                    <i data-lucide="chevron-right" class="folder-arrow ml-auto w-4 h-4"></i>
                `;
                
                const childrenContainer = document.createElement('div');
                childrenContainer.className = 'tree-children space-y-1 mt-1';
                
                folderEl.appendChild(itemEl);
                folderEl.appendChild(childrenContainer);
                container.appendChild(folderEl);

                itemEl.addEventListener('click', (e) => {
                    e.stopPropagation();
                    folderEl.classList.toggle('open');
                    lucide.createIcons();
                });
                
                createTreeView(content, childrenContainer);
            } else {
                const fileEl = document.createElement('div');
                fileEl.className = 'tree-item';
                fileEl.dataset.path = content;
                fileEl.innerHTML = `<i data-lucide="file-code-2" class="text-gray-400"></i><span>${name}</span>`;
                container.appendChild(fileEl);

                fileEl.addEventListener('click', () => {
                    displayFileContent(content);
                    document.querySelectorAll('.tree-item.active').forEach(el => el.classList.remove('active'));
                    fileEl.classList.add('active');
                });
            }
        });
    };

    const displayFileContent = (path) => {
        const content = projectData[path];
        const extension = path.split('.').pop();
        let lang = 'plaintext';

        switch (extension) {
            case 'js':
            case 'jsx':
                lang = 'javascript';
                break;
            case 'ts':
            case 'tsx':
                lang = 'typescript';
                break;
            case 'json':
                lang = 'json';
                break;
            case 'css':
                lang = 'css';
                break;
            case 'html':
                lang = 'html';
                break;
            case 'md':
                lang = 'markdown';
                break;
            case 'rules':
                lang = 'bash'; // Using bash for basic keyword highlighting
                break;
            default:
                if(path.includes('config')) lang = 'javascript';
        }
        
        fileNameEl.textContent = path;
        codeBlock.className = `language-${lang}`;
        codeBlock.textContent = content;
        Prism.highlightElement(codeBlock);
    };

    createTreeView(fileStructure, fileTree);
    lucide.createIcons();
    

    const firstFile = document.querySelector('.tree-item[data-path]');
    if (firstFile) {
        firstFile.click();
    }
});
