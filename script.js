// Configuration
const API_BASE_URL = 'http://localhost:5000'; // Change this to your backend URL

// DOM Elements
const marathiSentenceInput = document.getElementById('marathiSentence');
const loadingSpinner = document.getElementById('loadingSpinner');
const resultSection = document.getElementById('resultSection');
const jsonOutput = document.getElementById('jsonOutput');

// Result display elements
const tokenizationResult = document.getElementById('tokenizationResult');
const stopwordResult = document.getElementById('stopwordResult');
const lemmatizationResult = document.getElementById('lemmatizationResult');
const morphologicalResult = document.getElementById('morphologicalResult');
const posTaggingResult = document.getElementById('posTaggingResult');
const finalPredictionResult = document.getElementById('finalPredictionResult');
const disambiguationResult = document.getElementById('disambiguationResult');

async function processSentence() {
    const sentence = marathiSentenceInput.value.trim();
    
    if (!sentence) {
        alert('Please enter a Marathi sentence');
        return;
    }

    // Show loading spinner and hide results
    loadingSpinner.style.display = 'block';
    resultSection.style.display = 'none';

    try {
        // Send request to backend
        const response = await fetch(`${API_BASE_URL}/process`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ sentence: sentence })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        
        // Display results
        displayResults(data);
        
    } catch (error) {
        console.error('Error:', error);
        alert('Error processing sentence: ' + error.message);
    } finally {
        loadingSpinner.style.display = 'none';
        resultSection.style.display = 'block';
    }
}

// function displayResults(data) {
//     // Display raw JSON
//     jsonOutput.textContent = JSON.stringify(data, null, 2);

//     // Display individual steps
//     displayTokenization(data.tokenization);
//     displayStopwordRemoval(data.stopword_removal);
//     displayLemmatization(data.lemmatization);
//     displayMorphologicalAnalysis(data.morphological_analysis);
//     displayPOSTagging(data.pos_tagging);
//     displayDisambiguation(data.disambiguation);
//     displayFinalPrediction(data.disambiguation);
// }

// function displayResults(data) {
//     // Display individual steps
//     displayTokenization(data.tokenization);
//     displayStopwordRemoval(data.stopword_removal);
//     displayLemmatization(data.lemmatization);
//     displayMorphologicalAnalysis(data.morphological_analysis);
//     displayPOSTagging(data.pos_tagging);
//     displayDisambiguation(data.disambiguation);
//     displayFinalPrediction(data.disambiguation);
    
//     // Display detailed calculations
//     displayCalculationsTab(data.disambiguation);
// }


function displayResults(data) {
    // Display individual steps
    displayTokenization(data.tokenization);
    displayStopwordRemoval(data.stopword_removal);
    displayLemmatization(data.lemmatization);
    displayMorphologicalAnalysis(data.morphological_analysis);
    displayPOSTagging(data.pos_tagging);
    
    // Check if no ambiguous words found
    if (data.disambiguation && data.disambiguation.length === 0) {
        displayNoAmbiguousWords(data.message);
        displayCalculationsTab([]); // Empty for calculations tab
    } else {
        displayDisambiguation(data.disambiguation);
        displayFinalPrediction(data.disambiguation);
        displayCalculationsTab(data.disambiguation);
    }
}

// Add this new function to handle no ambiguous words case
function displayNoAmbiguousWords(message) {
    const noAmbiguousHTML = `
        <div class="no-ambiguous-card text-center py-5">
            <div class="icon-container mb-4">
                <i class="fas fa-check-circle text-success" style="font-size: 4rem;"></i>
            </div>
            <h3 class="text-success mb-3">No Ambiguous Words Found</h3>
            <p class="lead text-muted mb-4">${message || 'The sentence contains no words that require disambiguation.'}</p>
            <div class="info-box alert alert-info mx-auto" style="max-width: 500px;">
                <h5><i class="fas fa-info-circle me-2"></i>Analysis Complete</h5>
                <p class="mb-0">All NLP processing steps were completed successfully, but no word sense disambiguation was needed for this sentence.</p>
            </div>
        </div>
    `;
    
    // Update both disambiguation and final prediction sections
    disambiguationResult.innerHTML = noAmbiguousHTML;
    finalPredictionResult.innerHTML = noAmbiguousHTML;
}

function displayCalculationsTab(disambiguationData) {
    const calculationsResult = document.getElementById('calculationsResult');
    calculationsResult.innerHTML = displayDetailedCalculations(disambiguationData);
}


// Add this function to display the dimension note
function displayDimensionNote() {
    return `
        <div class="dimension-note alert alert-info mb-4">
            <h5><i class="fas fa-info-circle me-2"></i>Note on Vector Dimensions</h5>
            <p class="mb-2">
                <strong>In real NLP models</strong>, word embeddings typically use <strong>50-300 dimensions</strong> 
                to capture complex semantic relationships. However, displaying calculations with that many dimensions 
                would be impractical for visualization purposes.
            </p>
            <p class="mb-0">
                <strong>For this demonstration</strong>, we are using <strong>5-dimensional vectors</strong> that maintain 
                the same mathematical principles and produce identical relative similarity scores. The calculations shown 
                here accurately represent the process used by the actual model, just with fewer dimensions for clarity.
            </p>
        </div>
    `;
}

function displayTokenization(tokens) {
    tokenizationResult.innerHTML = `
        <p class="mb-2"><strong>Tokens:</strong></p>
        <div class="d-flex flex-wrap gap-2">
            ${tokens.map(token => `<span class="badge bg-primary fs-6">${token}</span>`).join('')}
        </div>
        <p class="mt-2 text-muted"><small>Total tokens: ${tokens.length}</small></p>
    `;
}

function displayStopwordRemoval(stopwords) {
    stopwordResult.innerHTML = `
        <p class="mb-2"><strong>Removed Stopwords:</strong></p>
        <div class="d-flex flex-wrap gap-2">
            ${stopwords.length > 0 
                ? stopwords.map(word => `<span class="badge bg-secondary fs-6">${word}</span>`).join('')
                : '<span class="text-muted">No stopwords found</span>'
            }
        </div>
    `;
}

function displayLemmatization(lemmatization) {
    const lemmas = Object.entries(lemmatization);
    lemmatizationResult.innerHTML = `
        <p class="mb-2"><strong>Root Words:</strong></p>
        <div class="table-responsive">
            <table class="table table-sm table-hover">
                <thead>
                    <tr>
                        <th>Original Word</th>
                        <th>Root Word</th>
                    </tr>
                </thead>
                <tbody>
                    ${lemmas.map(([original, root]) => `
                        <tr>
                            <td class="marathi-text">${original}</td>
                            <td class="marathi-text">${root}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function displayMorphologicalAnalysis(morphologicalData) {
    const analysis = Object.entries(morphologicalData);
    morphologicalResult.innerHTML = `
        <p class="mb-2"><strong>Morphological Features:</strong></p>
        <div class="table-responsive">
            <table class="table table-sm table-hover">
                <thead>
                    <tr>
                        <th>Word</th>
                        <th>Gender</th>
                        <th>Number</th>
                        <th>Tense</th>
                    </tr>
                </thead>
                <tbody>
                    ${analysis.map(([word, features]) => `
                        <tr>
                            <td class="marathi-text">${word}</td>
                            <td>${features.gender || 'N/A'}</td>
                            <td>${features.number || 'N/A'}</td>
                            <td>${features.tense || 'N/A'}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function displayPOSTagging(posData) {
    const tags = Object.entries(posData);
    posTaggingResult.innerHTML = `
        <p class="mb-2"><strong>Part-of-Speech Tags:</strong></p>
        <div class="d-flex flex-wrap gap-2">
            ${tags.map(([word, tag]) => `
                <div class="card" style="width: auto;">
                    <div class="card-body p-2">
                        <h6 class="card-title mb-1 marathi-text">${word}</h6>
                        <p class="card-text mb-0"><span class="badge bg-info">${tag}</span></p>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

function displayDisambiguation(disambiguationData) {
    // if (!disambiguationData || disambiguationData.length === 0) {
    //     disambiguationResult.innerHTML = '<p class="text-muted">No ambiguous words found in this sentence.</p>';
    //     return;
    // }
    if (!disambiguationData || disambiguationData.length === 0) {
        disambiguationResult.innerHTML = `
            <div class="alert alert-info">
                <i class="fas fa-info-circle me-2"></i>
                No ambiguous words found in this sentence.
            </div>
        `;
        return;
    }

    disambiguationResult.innerHTML = disambiguationData.map((item, index) => `
        <div class="ambiguous-word-card">
            <h5 class="mb-3">
                <i class="fas fa-search me-2"></i>
                Ambiguous Word ${index + 1}: 
                <span class="marathi-text text-primary">${item.ambiguous_word}</span>
            </h5>
            
            <div class="mb-3">
                <h6><i class="fas fa-list me-2"></i>Possible Senses:</h6>
                ${item.possible_senses.map(sense => `
                    <div class="sense-item ${sense.sense_id === item.final_prediction.sense_id ? 'selected-sense' : ''}">
                        <div class="d-flex justify-content-between align-items-center">
                            <strong class="marathi-text">${sense.gloss}</strong>
                            <span class="badge ${sense.sense_id === item.final_prediction.sense_id ? 'bg-success' : 'bg-secondary'}">
                                ${sense.sense_id}
                            </span>
                        </div>
                        ${sense.sense_id === item.final_prediction.sense_id ? 
                          '<small class="text-success"><i class="fas fa-check me-1"></i>Selected Sense</small>' : 
                          `<small class="text-muted">Similarity: ${item.similarity_scores[sense.sense_id].toFixed(3)}</small>`
                        }
                    </div>
                `).join('')}
            </div>
            
            <div class="row">
                <div class="col-md-6">
                    <h6><i class="fas fa-chart-line me-2"></i>Similarity Scores:</h6>
                    <div class="table-responsive">
                        <table class="table table-sm">
                            <thead>
                                <tr>
                                    <th>Sense</th>
                                    <th>Score</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${Object.entries(item.similarity_scores).map(([senseId, score]) => `
                                    <tr ${senseId === item.final_prediction.sense_id ? 'class="table-success"' : ''}>
                                        <td>${senseId}</td>
                                        <td>${score.toFixed(3)}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}


function displayDetailedCalculations(disambiguationData) {
    if (!disambiguationData || disambiguationData.length === 0) {
    //     return '<p class="text-muted">No ambiguous words found for calculations.</p>';
        // }
        return `
            <div class="no-calculations text-center py-5">
                <div class="icon-container mb-4">
                    <i class="fas fa-calculator text-muted" style="font-size: 4rem;"></i>
                </div>
                <h4 class="text-muted mb-3">No Calculations Available</h4>
                <p class="lead text-muted">No ambiguous words were found in the sentence, so no disambiguation calculations are needed.</p>
                <div class="alert alert-info mx-auto" style="max-width: 500px;">
                    <i class="fas fa-info-circle me-2"></i>
                    The sentence was processed successfully, but no word sense disambiguation was required.
                </div>
            </div>
        `;
    }

    return `
        ${displayDimensionNote()}
        ${disambiguationData.map((item, wordIndex) => `
        <div class="calculation-card mb-4">
            <h4 class="mb-3 text-primary">
                <i class="fas fa-calculator me-2"></i>
                Calculations for: <span class="marathi-text">"${item.ambiguous_word}"</span>
            </h4>
            
            ${item.possible_senses.map((sense, senseIndex) => {
                const score = item.similarity_scores[sense.sense_id];
                const isWinner = sense.sense_id === item.final_prediction.sense_id;
                
                return `
                <div class="sense-calculation mb-4 ${isWinner ? 'winner-calculation' : ''}">
                    <div class="calculation-header d-flex justify-content-between align-items-center mb-3">
                        <h5 class="mb-0">
                            <span class="badge ${isWinner ? 'bg-success' : 'bg-secondary'} me-2">${sense.sense_id}</span>
                            ${sense.gloss}
                        </h5>
                        <span class="final-score badge ${isWinner ? 'bg-success' : 'bg-warning'} fs-6">
                            Score: ${score.toFixed(3)}
                        </span>
                    </div>

                    <div class="calculation-steps">
                        <!-- Step 1: Vector Display -->
                        <div class="calculation-step mb-3">
                            <h6 class="step-title">Step 1: Vector Representations</h6>
                            <div class="row">
                                <div class="col-md-6">
                                    <p class="mb-1"><strong>Context Vector:</strong></p>
                                    <div class="vector-display">
                                        ${formatVector(item.embeddings.context_vector)}
                                    </div>
                                    <small class="text-muted">4-dimensional representation</small>
                                </div>
                                <div class="col-md-6">
                                    <p class="mb-1"><strong>${sense.sense_id} Vector:</strong></p>
                                    <div class="vector-display">
                                        ${formatVector(item.embeddings.sense_vectors[sense.sense_id])}
                                    </div>
                                    <small class="text-muted">4-dimensional representation</small>
                                </div>
                            </div>
                        </div>

                        <!-- Step 2: Dot Product Calculation -->
                        <div class="calculation-step mb-3">
                            <h6 class="step-title">Step 2: Dot Product Calculation</h6>
                            <p class="formula">A·B = Σ(A<sub>i</sub> × B<sub>i</sub>)</p>
                            <div class="dot-product-calculation">
                                ${calculateDotProductSteps(
                                    item.embeddings.context_vector, 
                                    item.embeddings.sense_vectors[sense.sense_id],
                                    sense.sense_id
                                )}
                            </div>
                        </div>

                        <!-- Step 3: Magnitude Calculation -->
                        <div class="calculation-step mb-3">
                            <h6 class="step-title">Step 3: Vector Magnitudes</h6>
                            <div class="row">
                                <div class="col-md-6">
                                    <p class="formula">||A|| = √Σ(A<sub>i</sub>²)</p>
                                    ${calculateMagnitudeSteps(item.embeddings.context_vector, 'A')}
                                </div>
                                <div class="col-md-6">
                                    <p class="formula">||B|| = √Σ(B<sub>i</sub>²)</p>
                                    ${calculateMagnitudeSteps(item.embeddings.sense_vectors[sense.sense_id], 'B')}
                                </div>
                            </div>
                        </div>

                        <!-- Step 4: Cosine Similarity -->
                        <div class="calculation-step mb-3">
                            <h6 class="step-title">Step 4: Cosine Similarity</h6>
                            <p class="formula">cos(θ) = (A·B) / (||A|| × ||B||)</p>
                            ${calculateCosineSimilaritySteps(
                                item.embeddings.context_vector,
                                item.embeddings.sense_vectors[sense.sense_id],
                                sense.sense_id
                            )}
                        </div>

                        ${isWinner ? `
                        <div class="winner-banner text-center p-3 bg-success text-white rounded">
                            <h5 class="mb-0">
                                <i class="fas fa-trophy me-2"></i>
                                WINNING SENSE - Highest Similarity Score
                            </h5>
                        </div>
                        ` : ''}
                    </div>
                </div>
                `;
            }).join('')}
        </div>
        `).join('')}
    `;
}

// Helper function to format vectors beautifully
function formatVector(vector) {
    return `
        <div class="vector-container">
            [${vector.map((val, index) => `
                <span class="vector-element ${val >= 0 ? 'positive' : 'negative'}">
                    ${val.toFixed(2)}
                </span>
            `).join(', ')}]
        </div>
    `;
}

// Calculate and display dot product steps
function calculateDotProductSteps(vectorA, vectorB, senseId) {
    let steps = '';
    let dotProduct = 0;
    
    steps += '<div class="calculation-breakdown">';
    steps += '<p><strong>Calculation:</strong></p>';
    steps += '<div class="calculation-line">A·B = ';
    
    vectorA.forEach((a, i) => {
        const product = a * vectorB[i];
        dotProduct += product;
        const sign = product >= 0 ? '+' : '';
        
        steps += `(${a.toFixed(2)} × ${vectorB[i].toFixed(2)}) ${sign}`;
    });
    
    steps = steps.slice(0, -2); // Remove last "+ "
    steps += `</div>`;
    steps += `<div class="calculation-line"><strong>Dot Product = ${dotProduct.toFixed(4)}</strong></div>`;
    steps += '</div>';
    
    return steps;
}

// Calculate and display magnitude steps
function calculateMagnitudeSteps(vector, vectorName) {
    let steps = '';
    let sumOfSquares = 0;
    
    steps += '<div class="calculation-breakdown">';
    steps += `<p><strong>Calculation for ||${vectorName}||:</strong></p>`;
    steps += `<div class="calculation-line">||${vectorName}||² = `;
    
    vector.forEach((val, i) => {
        const square = val * val;
        sumOfSquares += square;
        steps += `(${val.toFixed(2)}²) + `;
    });
    
    steps = steps.slice(0, -3); // Remove last "+ "
    steps += `</div>`;
    steps += `<div class="calculation-line">||${vectorName}||² = ${sumOfSquares.toFixed(4)}</div>`;
    steps += `<div class="calculation-line">||${vectorName}|| = √${sumOfSquares.toFixed(4)} = ${Math.sqrt(sumOfSquares).toFixed(4)}</div>`;
    steps += '</div>';
    
    return steps;
}

// Calculate and display cosine similarity steps
function calculateCosineSimilaritySteps(vectorA, vectorB, senseId) {
    // Calculate dot product
    let dotProduct = 0;
    vectorA.forEach((a, i) => {
        dotProduct += a * vectorB[i];
    });
    
    // Calculate magnitudes
    let magA = 0, magB = 0;
    vectorA.forEach(val => { magA += val * val; });
    vectorB.forEach(val => { magB += val * val; });
    magA = Math.sqrt(magA);
    magB = Math.sqrt(magB);
    
    const similarity = dotProduct / (magA * magB);
    
    return `
        <div class="calculation-breakdown">
            <p><strong>Final Calculation:</strong></p>
            <div class="calculation-line">
                cos(θ) = ${dotProduct.toFixed(4)} / (${magA.toFixed(4)} × ${magB.toFixed(4)})
            </div>
            <div class="calculation-line">
                cos(θ) = ${dotProduct.toFixed(4)} / ${(magA * magB).toFixed(4)}
            </div>
            <div class="calculation-line final-result">
                <strong>cos(θ) = ${similarity.toFixed(4)}</strong>
            </div>
        </div>
    `;
}


function displayFinalPrediction(disambiguationData) {
    // if (!disambiguationData || disambiguationData.length === 0) {
    //     finalPredictionResult.innerHTML = '<p class="text-muted">No ambiguous words to disambiguate.</p>';
    //     return;
    // }
    if (!disambiguationData || disambiguationData.length === 0) {
        finalPredictionResult.innerHTML = `
            <div class="alert alert-success text-center">
                <h4><i class="fas fa-check-circle me-2"></i>Clear Sentence</h4>
                <p class="mb-0">No ambiguous words detected - all words have clear, unambiguous meanings in this context.</p>
            </div>
        `;
        return;
    }

    finalPredictionResult.innerHTML = disambiguationData.map(item => `
        <div class="mb-3 p-3 bg-light rounded">
            <h5 class="text-dark mb-2">
                <i class="fas fa-bullseye me-2"></i>
                Word: <span class="marathi-text text-primary">${item.ambiguous_word}</span>
            </h5>
            <p class="mb-1"><strong>Selected Sense:</strong> ${item.final_prediction.sense_id}</p>
            <p class="mb-0 marathi-text"><strong>Meaning:</strong> ${item.final_prediction.gloss}</p>
        </div>
    `).join('');
}

// Allow Enter key to process sentence
marathiSentenceInput.addEventListener('keypress', function(event) {
    if (event.key === 'Enter') {
        processSentence();
    }
});