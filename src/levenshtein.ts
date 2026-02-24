export type LevenshteinStep =
  | { op: 'match'; word: string }
  | { op: 'substitute'; from: string; to: string }
  | { op: 'insert'; word: string }
  | { op: 'delete'; word: string };

function tokenize(s: string): string[] {
  return s.trim().split(/\s+/).filter(Boolean);
}


// My own implementation of the Levenshtein distance algorithm
export function levenshtein(referenceSentence: string, hypothesisSentence: string): LevenshteinStep[] {
  const referenceWords = tokenize(referenceSentence);
  const hypothesisWords = tokenize(hypothesisSentence);
  const referenceLength = referenceWords.length;
  const hypothesisLength = hypothesisWords.length;

  const lev_distance: number[][] = Array.from({ length: referenceLength + 1 }, () => []);
  const operation: ('match' | 'substitute' | 'insert' | 'delete')[][] = Array.from(
    { length: referenceLength + 1 },
    () => []
  );
  /**
   Set the rows of lev distance to i and that of operation to "delete" 
   because that is the cost of deleting the i-th word in the reference 
   to match the hypothesis
   */
  for (let i = 0; i <= referenceLength; i++) {
    lev_distance[i]![0] = i;
    operation[i]![0] = 'delete';
  }
  
  /**
   Set the columns of lev distance to j and that of operation to "insert" 
   because that is the cost of inserting the j-th word in the reference 
   to match the hypothesis
   */
  for (let j = 0; j <= hypothesisLength; j++) {
    lev_distance[0]![j] = j;
    operation[0]![j] = 'insert';
  }
  
  
  //The prefix of both sentences is a match by default 
  operation[0]![0] = 'match';

  for (let i = 1; i <= referenceLength; i++) {
    for (let j = 1; j <= hypothesisLength; j++) {
      const referenceWord = referenceWords[i - 1]!;
      const hypothesisWord = hypothesisWords[j - 1]!;
      const wordsMatch = referenceWord.toLowerCase() === hypothesisWord.toLowerCase();

      // Three ways to reach (i, j): diagonal = match/substitute, left = insert, up = delete
      const costFromDiagonal = lev_distance[i - 1]![j - 1]! + (wordsMatch ? 0 : 1); 
      const costFromLeft = lev_distance[i]![j - 1]! + 1;   
      const costFromUp = lev_distance[i - 1]![j]! + 1;     

      const minCost = Math.min(costFromDiagonal, costFromLeft, costFromUp);
      lev_distance[i]![j] = minCost;

      if (minCost === costFromDiagonal) {
        operation[i]![j] = wordsMatch ? 'match' : 'substitute';
      } else if (minCost === costFromLeft) {
        operation[i]![j] = 'insert';
      } else {
        operation[i]![j] = 'delete';
      }
    }
  }

  const steps: LevenshteinStep[] = [];
  let refIdx = referenceLength;
  let hypIdx = hypothesisLength;

  
  //Backtrack from (referenceLength, hypothesisLength) to (0, 0).
  while (refIdx > 0 || hypIdx > 0) {
    const currentOp = operation[refIdx]?.[hypIdx];
    if (currentOp === 'match') {
      // Same word in both, match, step back diagonally 
      steps.unshift({ op: 'match', word: referenceWords[refIdx - 1]! });
      refIdx--;
      hypIdx--;
    } else if (currentOp === 'substitute') {
      // Different words aligned, substitute, step back diagonally
      steps.unshift({
        op: 'substitute',
        from: referenceWords[refIdx - 1]!,
        to: hypothesisWords[hypIdx - 1]!,
      });
      refIdx--;
      hypIdx--;
    } else if (currentOp === 'insert') {
      // Word only in hypothesis,insert, step left 
      steps.unshift({ op: 'insert', word: hypothesisWords[hypIdx - 1]! });
      hypIdx--;
    } else {
      // Word only in reference, delete, step up
      steps.unshift({ op: 'delete', word: referenceWords[refIdx - 1]! });
      refIdx--;
    }
  }

  return steps;
}
